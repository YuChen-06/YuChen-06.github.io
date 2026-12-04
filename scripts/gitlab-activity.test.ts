import assert from 'node:assert/strict'
import { test } from 'node:test'

import { parseGitLabActivity } from '../src/data/gitlab-activity'

test('accepts an approved dated aggregate and orders days', () => {
  const updated = '2024-03-01'
  assert.deepEqual(parseGitLabActivity(JSON.stringify({
    updated,
    days: [{ date: updated, count: 0 }, { date: '2024-02-29', count: 2 }]
  }), updated), {
    updated,
    days: [{ date: '2024-02-29', count: 2 }, { date: updated, count: 0 }]
  })
})

test('omits absent aggregates and rejects malformed or extra fields', () => {
  const updated = '2024-03-01'
  const day = { date: updated, count: 1 }
  assert.equal(parseGitLabActivity(undefined, updated), undefined)
  assert.equal(parseGitLabActivity('{', updated), undefined)
  for (const data of [
    { updated, days: [] },
    { updated, days: [day, day] },
    { updated, days: [{ ...day, project: 'extra' }] },
    { updated, days: [{ ...day, count: -1 }] },
    { updated, days: [{ ...day, date: '2023-02-29' }] },
    { updated, days: [{ ...day, date: '2023-02-28' }] },
    { updated, days: [{ ...day, date: '2024-03-02' }] },
    { updated: '2024-03-02', days: [day] }
  ]) {
    assert.equal(parseGitLabActivity(JSON.stringify(data), updated), undefined)
  }
})
