import { mkdir, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'

const profile = parseProfile(process.env.GITLAB_PROFILE_URL)
const token = process.env.GITLAB_ACTIVITY_TOKEN
const includePrivate = process.env.GITLAB_INCLUDE_PRIVATE_ACTIVITY === 'true'
const snapshotPath = new URL('../src/data/gitlab-activity.json', import.meta.url)
const days = 366
const end = new Date()
const start = new Date(end)
start.setUTCDate(start.getUTCDate() - (days - 1))

function parseProfile(value) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash &&
      /^\/[a-z0-9_][a-z0-9_.-]*\/?$/i.test(url.pathname)) return url
  } catch {}
  return undefined
}

function level(count) {
  return [1, 4, 8, 16].filter((threshold) => count >= threshold).length
}

async function request(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'PRIVATE-TOKEN': token },
    signal: AbortSignal.timeout(15_000)
  })
  if (!response.ok) throw new Error(`GitLab request failed: ${response.status}`)
  return response.json()
}

function dayKey(value) {
  return value.slice(0, 10)
}

export function shouldIncludeProject(visibility, allowPrivate = includePrivate) {
  return visibility === 'public' || (allowPrivate && visibility === 'private')
}

async function main() {
  if (!profile || !token) throw new Error('GitLab profile and token are required')
  const api = new URL('/api/v4/', profile)
  const user = await request(new URL('user', api))
  const from = start.toISOString().slice(0, 10)
  const to = end.toISOString().slice(0, 10)
  const events = []

  for (let page = 1; page <= 20; page += 1) {
    const pageEvents = await request(new URL(`users/${user.id}/events?after=${from}&before=${to}&per_page=100&page=${page}`, api))
    if (!Array.isArray(pageEvents) || pageEvents.length === 0) break
    events.push(...pageEvents)
    if (pageEvents.length < 100) break
  }

  const projectIds = new Set(events
    .filter((event) => event.author_id === user.id && event.project_id)
    .map((event) => event.project_id))
  const publicProjects = new Set()
  for (const projectId of projectIds) {
    try {
      const project = await request(new URL(`projects/${projectId}`, api))
      if (shouldIncludeProject(project.visibility)) publicProjects.add(projectId)
    } catch {
      // Unavailable and deleted projects are excluded.
    }
  }

  const counts = new Map()
  for (const event of events) {
    if (event.author_id !== user.id || !publicProjects.has(event.project_id)) continue
    const date = dayKey(event.created_at)
    counts.set(date, (counts.get(date) ?? 0) + 1)
  }
  if (counts.size === 0) throw new Error('No verified GitLab activity')

  const snapshot = {
    updated: end.toISOString().slice(0, 10),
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
  console.log('Refreshed the verified GitLab activity snapshot.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main()
  } catch {
    console.error('GitLab activity refresh skipped. The existing approved snapshot is unchanged.')
    process.exitCode = 1
  }
}
