import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { parseActivity } from '../src/data/activity'

test('accepts an approved dated aggregate and orders days', () => {
  const updated = '2024-03-01'
  assert.deepEqual(parseActivity(JSON.stringify({
    updated,
    days: [{ date: updated, level: 0 }, { date: '2024-02-29', level: 2 }]
  }), updated), {
    updated,
    days: [{ date: '2024-02-29', level: 2 }, { date: updated, level: 0 }]
  })
})

test('omits absent aggregates and rejects malformed or extra fields', () => {
  const updated = '2024-03-01'
  const day = { date: updated, level: 1 }
  assert.equal(parseActivity(undefined, updated), undefined)
  assert.equal(parseActivity('{', updated), undefined)
  for (const data of [
    { updated, days: [] },
    { updated, days: [day], total: 1 },
    { updated, days: [day, day] },
    { updated, days: [{ ...day, project: 'extra' }] },
    { updated, days: [{ ...day, count: 1 }] },
    { updated, days: [{ date: updated, count: 1 }] },
    { updated, days: [{ ...day, level: -1 }] },
    { updated, days: [{ ...day, level: 5 }] },
    { updated, days: [{ ...day, date: '2023-02-29' }] },
    { updated, days: [{ ...day, date: '2023-02-28' }] },
    { updated, days: [{ ...day, date: '2024-03-02' }] },
    { updated: '2024-03-02', days: [day] }
  ]) {
    assert.equal(parseActivity(JSON.stringify(data), updated), undefined)
  }
})

test('accepts a GitHub total without accepting per-day counts', () => {
  const updated = '2024-03-01'
  const day = { date: updated, level: 1 }
  const expected = { updated, days: [day], total: 2 }
  assert.deepEqual(parseActivity(JSON.stringify(expected), updated, true), expected)
  assert.equal(parseActivity(JSON.stringify({ ...expected, days: [{ ...day, count: 2 }] }), updated, true), undefined)
})

test('validates the GitHub contribution fallback snapshot', () => {
  const snapshot = parseActivity(readFileSync(new URL('../src/data/github-activity.json', import.meta.url), 'utf8'), undefined, true)
  assert.ok(snapshot)
  assert.ok(snapshot.days.length >= 365)
  const latest = Date.parse(snapshot.days.at(-1)!.date)
  assert.equal(latest - Date.parse(snapshot.days[0].date), (snapshot.days.length - 1) * 86_400_000)
})
