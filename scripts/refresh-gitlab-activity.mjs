import { mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const profile = parseProfile(process.env.GITLAB_PROFILE_URL)
const token = process.env.GITLAB_ACTIVITY_TOKEN
const includePrivate = process.env.GITLAB_INCLUDE_PRIVATE_ACTIVITY === 'true'
const snapshotPath = new URL('../src/data/gitlab-activity.json', import.meta.url)
const days = 366
const end = new Date()
const start = new Date(end)
start.setUTCDate(start.getUTCDate() - (days - 1))

export function parseProfile(value) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash &&
      /^\/[a-z0-9_][a-z0-9_.-]*\/?$/i.test(url.pathname)) return url
  } catch {}
  return undefined
}

export function level(count) {
  return [1, 10, 20, 30].filter((threshold) => count >= threshold).length
}

export function shouldIncludeProject(visibility, allowPrivate = false) {
  return visibility === 'public' || (allowPrivate && visibility === 'private')
}

export function isInRange(date, from, to) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= from && date <= to
}

export function nativeCalendarDays(calendar, from, to) {
  if (!calendar || typeof calendar !== 'object' || Array.isArray(calendar)) return undefined
  const counts = new Map()
  for (const [date, count] of Object.entries(calendar)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isInteger(count) || count < 0) return undefined
    const parsedDate = new Date(`${date}T00:00:00Z`)
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) return undefined
    if (!isInRange(date, from, to)) continue
    counts.set(date, count)
  }
  return counts
}

async function request(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'PRIVATE-TOKEN': token },
    redirect: 'error',
    signal: AbortSignal.timeout(15_000)
  })
  if (!response.ok) throw new Error(`GitLab request failed: ${response.status}`)
  return { data: await response.json(), nextPage: response.headers.get('x-next-page') }
}

async function fetchNativeCalendar(username) {
  const url = new URL(`/users/${encodeURIComponent(username)}/calendar.json`, profile.origin)
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000)
    })
    if (!response.ok) return undefined
    return await response.json()
  } catch {
    return undefined
  }
}

function nativeFileArgument(args) {
  if (args.length === 0) return undefined
  if (args.length !== 2 || args[0] !== '--native-file' || !args[1]) {
    throw new Error('Expected --native-file <path>')
  }
  return args[1]
}

async function readNativeFile(file) {
  if (!includePrivate) throw new Error('Native calendar import requires the explicit private-activity opt-in')
  const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
  const candidate = resolve(projectRoot, file)
  if (isAbsolute(file) || relative(projectRoot, candidate).startsWith(`..${sep}`) || relative(projectRoot, candidate) === '..') {
    throw new Error('Native calendar file must be inside the repository')
  }
  const actualPath = await realpath(candidate)
  const actualRelative = relative(projectRoot, actualPath)
  if (actualRelative.startsWith(`..${sep}`) || actualRelative === '..') {
    throw new Error('Native calendar file must be inside the repository')
  }
  let parsed
  try {
    parsed = JSON.parse(await readFile(actualPath, 'utf8'))
  } catch {
    throw new Error('Native calendar file is not valid JSON')
  }
  return parsed
}

async function fetchEvents(api, userId, from, to) {
  const events = []
  let page = 1
  const maximumPages = 500
  while (page <= maximumPages) {
    const url = new URL(`users/${userId}/events`, api)
    url.search = new URLSearchParams({ after: from, before: to, per_page: '100', page: String(page) })
    const { data, nextPage } = await request(url)
    if (!Array.isArray(data)) throw new Error('Invalid GitLab event response')
    events.push(...data)
    if (data.length === 0 || data.length < 100) return events
    if (nextPage === '') return events
    if (nextPage === null) throw new Error('GitLab pagination metadata missing')
    const parsed = Number(nextPage)
    if (!Number.isInteger(parsed) || parsed !== page + 1) throw new Error('Invalid GitLab pagination response')
    page = parsed
  }
  throw new Error('GitLab event pagination limit reached')
}

async function main() {
  const nativeFile = nativeFileArgument(process.argv.slice(2))
  const startDate = start.toISOString().slice(0, 10)
  const endDate = end.toISOString().slice(0, 10)
  let counts

  if (nativeFile) {
    counts = nativeCalendarDays(await readNativeFile(nativeFile), startDate, endDate)
    if (!counts?.size) throw new Error('Native calendar file has no dates in the display window')
  } else {
    if (!profile) throw new Error('GitLab profile is required')
    const profileUsername = profile.pathname.replace(/^\//, '').replace(/\/$/, '')
    const nativeData = includePrivate ? await fetchNativeCalendar(profileUsername) : undefined
    counts = nativeCalendarDays(nativeData, startDate, endDate)
    if (!counts?.size) counts = undefined
    if (!counts) {
      if (!token) throw new Error('GitLab API token is required when native calendar access is unavailable')
      const api = new URL('/api/v4/', profile)
      const { data: user } = await request(new URL('user', api))
      if (!user?.id || !user?.username || user.username.toLowerCase() !== profileUsername.toLowerCase()) {
        throw new Error('GitLab token user does not match configured profile')
      }
      const from = new Date(start)
      from.setUTCDate(from.getUTCDate() - 1)
      const to = new Date(end)
      to.setUTCDate(to.getUTCDate() + 1)
      const fromDate = from.toISOString().slice(0, 10)
      const toDate = to.toISOString().slice(0, 10)
      const events = await fetchEvents(api, user.id, fromDate, toDate)
      const eligibleEvents = events.filter((event) => event.author_id === user.id && event.project_id &&
        typeof event.created_at === 'string' && isInRange(event.created_at.slice(0, 10), startDate, endDate))

      const projectIds = new Set(eligibleEvents.map((event) => event.project_id))
      const allowedProjects = new Set()
      for (const projectId of projectIds) {
        try {
          const { data: project } = await request(new URL(`projects/${projectId}`, api))
          if (shouldIncludeProject(project.visibility, includePrivate)) allowedProjects.add(projectId)
        } catch {
          // Fail closed: do not publish an incomplete or unverifiable snapshot.
          throw new Error('GitLab project visibility could not be verified')
        }
      }

      counts = new Map()
      for (const event of eligibleEvents) {
        if (!allowedProjects.has(event.project_id)) continue
        const date = event.created_at.slice(0, 10)
        counts.set(date, (counts.get(date) ?? 0) + 1)
      }
      if (counts.size === 0) throw new Error('No verified GitLab activity')
    }
  }

  const snapshot = {
    updated: endDate,
    days: Array.from({ length: days }, (_, index) => {
      const date = new Date(start)
      date.setUTCDate(start.getUTCDate() + index)
      const key = date.toISOString().slice(0, 10)
      return { date: key, level: level(counts.get(key) ?? 0) }
    })
  }
  const temporary = new URL('../src/data/gitlab-activity.json.tmp', import.meta.url)
  await mkdir(dirname(snapshotPath.pathname), { recursive: true })
  await writeFile(temporary, `${JSON.stringify(snapshot, null, 2)}\n`)
  await rename(temporary, snapshotPath)
  console.log(nativeFile
    ? 'Imported the approved GitLab calendar snapshot.'
    : 'Refreshed the verified GitLab activity snapshot.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main()
  } catch {
    console.error('GitLab activity refresh skipped. The existing approved snapshot is unchanged.')
    process.exitCode = 1
  }
}
