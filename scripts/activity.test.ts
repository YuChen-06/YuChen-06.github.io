import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { parseActivity } from '../src/data/activity'

const updated = '2024-03-01'
const day = { date: updated, count: 2 }

test('accepts exact counts and orders days', () => {
  const first = { date: '2024-02-29', count: 0 }
  assert.deepEqual(parseActivity(JSON.stringify({ updated, total: 2, days: [day, first] }), 'GitHub', updated), {
    updated, total: 2, days: [first, day]
  })
})

test('rejects malformed data, inconsistent totals and extra fields', () => {
  assert.equal(parseActivity(undefined, 'GitHub', updated), undefined)
  assert.equal(parseActivity('{', 'GitHub', updated), undefined)
  for (const data of [
    { updated, total: 0, days: [] },
    { updated, total: 1, days: [day] },
    { updated, total: 4, days: [day, day] },
    { updated, total: 2, days: [{ ...day, project: 'extra' }] },
    { updated, total: 2, days: [{ ...day, date: '2024-02-28', count: 0 }, day] },
    { updated, total: 2, days: [{ ...day, date: '2023-02-29' }] },
    { updated, total: 2, days: [{ ...day, date: '2024-03-02' }] },
    { updated: '2024-03-02', total: 2, days: [day] }
  ]) {
    assert.equal(parseActivity(JSON.stringify(data), 'GitHub', updated), undefined)
  }
})

test('preserves the source of exact GitLab counts and accepts the legacy calendar without deriving counts', () => {
  for (const source of ['native-calendar', 'events-api']) {
    const expected = { updated, source, total: 2, days: [day] }
    assert.deepEqual(parseActivity(JSON.stringify(expected), 'GitLab', updated), expected)
  }
  const legacy = { updated, days: [{ date: updated, level: 1 }] }
  assert.deepEqual(parseActivity(JSON.stringify(legacy), 'GitLab', updated), legacy)
  assert.equal(parseActivity(JSON.stringify(legacy), 'GitHub', updated), undefined)
})

test('validates the checked in GitHub and GitLab snapshots', () => {
  for (const [platform, name] of [['GitHub', 'github-activity.json'], ['GitLab', 'gitlab-activity-fallback.json']] as const) {
    const snapshot = parseActivity(readFileSync(new URL('../src/data/' + name, import.meta.url), 'utf8'), platform)
    assert.ok(snapshot, name)
    assert.ok(snapshot.days.length >= 365, name)
  }
})
