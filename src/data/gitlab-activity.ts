import { z } from 'astro/zod'

const dayMs = 86_400_000
const date = z.iso.date()

const snapshot = z.strictObject({
  updated: date,
  days: z.array(z.strictObject({
    date,
    count: z.number().int().nonnegative()
  })).min(1).max(366)
})

export function parseGitLabActivity(source: string | undefined, today = new Date().toISOString().slice(0, 10)) {
  if (!source) return undefined
  let input: unknown
  try {
    input = JSON.parse(source)
  } catch {
    return undefined
  }
  const result = snapshot.safeParse(input)
  if (!result.success || result.data.updated > today) return undefined

  const { updated, days } = result.data
  const end = Date.parse(updated)
  const seen = new Set<string>()
  for (const day of days) {
    if (day.date > updated || end - Date.parse(day.date) >= 366 * dayMs || seen.has(day.date)) {
      return undefined
    }
    seen.add(day.date)
  }

  return { updated, days: [...days].sort((left, right) => left.date.localeCompare(right.date)) }
}
