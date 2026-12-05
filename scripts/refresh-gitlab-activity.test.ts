import assert from 'node:assert/strict'
import { test } from 'node:test'

import { shouldIncludeProject } from './refresh-gitlab-activity.mjs'

test('private GitLab projects require explicit approval', () => {
  assert.equal(shouldIncludeProject('public', false), true)
  assert.equal(shouldIncludeProject('private', false), false)
  assert.equal(shouldIncludeProject('private', true), true)
  assert.equal(shouldIncludeProject('internal', true), false)
})
