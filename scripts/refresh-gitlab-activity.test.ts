import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isInRange, makeDailyCounts, nativeCalendarDays, parseProfile, shouldIncludeProject } from './refresh-gitlab-activity.mjs'

test('private projects require the explicit activity opt-in', () => {
  assert.equal(shouldIncludeProject('public'), true)
  assert.equal(shouldIncludeProject('private'), false)
  assert.equal(shouldIncludeProject('private', true), true)
  assert.equal(shouldIncludeProject('internal'), false)
  assert.equal(shouldIncludeProject('internal', true), false)
  assert.equal(shouldIncludeProject(undefined), false)
})

test('native calendar import accepts date-count maps and keeps the requested window', () => {
  const dates = nativeCalendarDays({ '2025-12-04': 5, '2025-12-05': 10, '2025-12-06': 40 }, '2025-12-05', '2025-12-05')
  assert.deepEqual(dates, new Map([['2025-12-05', 10]]))
  assert.equal(nativeCalendarDays([{ date: '2025-12-05', count: 1 }], '2025-12-05', '2025-12-05'), undefined)
  assert.equal(nativeCalendarDays({ '2025-12-05': -1 }, '2025-12-05', '2025-12-05'), undefined)
  assert.equal(nativeCalendarDays({ '2025-02-31': 1 }, '2025-02-01', '2025-02-28'), undefined)
})

test('daily output preserves exact source counts and fills missing dates with zero', () => {
  assert.deepEqual(
    makeDailyCounts('2025-12-05', 3, new Map([['2025-12-05', 12], ['2025-12-07', 4]])),
    [
      { date: '2025-12-05', count: 12 },
      { date: '2025-12-06', count: 0 },
      { date: '2025-12-07', count: 4 }
    ]
  )
})

test('profile URL must be a plain HTTPS username path', () => {
  assert.equal(parseProfile('https://git.example.org/Yuchen')?.pathname, '/Yuchen')
  assert.equal(parseProfile('http://git.example.org/Yuchen'), undefined)
  assert.equal(parseProfile('https://git.example.org/group/Yuchen'), undefined)
  assert.equal(parseProfile('https://git.example.org/Yuchen?private=1'), undefined)
})

test('event dates are filtered inclusively against UTC date boundaries', () => {
  assert.equal(isInRange('2025-12-05', '2025-12-05', '2026-12-05'), true)
  assert.equal(isInRange('2025-12-04', '2025-12-05', '2026-12-05'), false)
  assert.equal(isInRange('2026-12-06', '2025-12-05', '2026-12-05'), false)
  assert.equal(isInRange('not-a-date', '2025-12-05', '2026-12-05'), false)
})
