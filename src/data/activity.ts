import { z } from 'astro/zod'

const dayMs = 86_400_000
const date = z.iso.date()

const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER)
const githubSnapshot = z.strictObject({
  updated: date,
  total: count,
  days: z.array(z.strictObject({
    date,
    count
  })).min(1).max(366)
})
const gitlabSnapshot = githubSnapshot.extend({ source: z.enum(['native-calendar', 'events-api']) })
const gitlabLegacySnapshot = z.strictObject({
  updated: date,
  days: z.array(z.strictObject({ date, level: z.number().int().min(0).max(4) })).min(1).max(366)
})

export function parseActivity(source: string | undefined, platform: 'GitHub' | 'GitLab', today = new Date().toISOString().slice(0, 10)) {
  if (!source) return undefined
  let input: unknown
  try {
    input = JSON.parse(source)
  } catch {
    return undefined
  }
  const result = (platform === 'GitHub' ? githubSnapshot : gitlabSnapshot.or(gitlabLegacySnapshot)).safeParse(input)
  if (!result.success || result.data.updated > today) return undefined

  const { updated, days } = result.data
  const end = Date.parse(updated)
  const sorted = [...days].sort((left, right) => left.date.localeCompare(right.date))
  for (const [index, day] of sorted.entries()) {
    const previous = sorted[index - 1]
    if (day.date > updated || end - Date.parse(day.date) >= 366 * dayMs ||
        (previous && Date.parse(day.date) - Date.parse(previous.date) !== dayMs)) {
      return undefined
    }
  }

  if ('total' in result.data && result.data.days.reduce((sum, day) => sum + day.count, 0) !== result.data.total) return undefined
  return { ...result.data, days: sorted }
}
