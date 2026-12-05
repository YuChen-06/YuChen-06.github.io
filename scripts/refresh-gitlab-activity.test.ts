import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isInRange, level, nativeCalendarDays, parseProfile, shouldIncludeProject } from './refresh-gitlab-activity.mjs'

test('private projects require the explicit activity opt-in', () => {
  assert.equal(shouldIncludeProject('public'), true)
  assert.equal(shouldIncludeProject('private'), false)
  assert.equal(shouldIncludeProject('private', true), true)
  assert.equal(shouldIncludeProject('internal'), false)
  assert.equal(shouldIncludeProject('internal', true), false)
  assert.equal(shouldIncludeProject(undefined), false)
})

test('native GitLab activity thresholds map to levels without publishing counts', () => {
  assert.deepEqual([0, 1, 9, 10, 19, 20, 29, 30, 100].map(level), [0, 1, 1, 2, 2, 3, 3, 4, 4])
})

test('native calendar import accepts date-count maps and keeps the requested window', () => {
  const dates = nativeCalendarDays({ '2025-12-04': 5, '2025-12-05': 10, '2025-12-06': 40 }, '2025-12-05', '2025-12-05')
  assert.deepEqual(dates, new Map([['2025-12-05', 10]]))
  assert.equal(nativeCalendarDays([{ date: '2025-12-05', count: 1 }], '2025-12-05', '2025-12-05'), undefined)
  assert.equal(nativeCalendarDays({ '2025-12-05': -1 }, '2025-12-05', '2025-12-05'), undefined)
  assert.equal(nativeCalendarDays({ '2025-02-31': 1 }, '2025-02-01', '2025-02-28'), undefined)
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
