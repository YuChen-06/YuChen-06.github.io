import assert from 'node:assert/strict'
import { test } from 'node:test'
import snapshot from '../src/data/friend-circle.json'
import { friendCircleSnapshot, friendCircleTime } from '../src/data/friend-circle'

const statistics = {
  last_updated_time: '2026-12-04 17:00:00',
  friends_num: 1,
  active_num: 1,
  error_num: 0
}
const article = {
  title: '<b>RSS title</b>',
  author: 'Example',
  created: '2026-12-03 12:34',
  link: 'https://example.com/post',
  avatar: 'https://example.com/avatar.png'
}

test('accepts the checked-in snapshot, a successful crawl and an empty feed', () => {
  if (snapshot !== null) friendCircleSnapshot.parse(snapshot)
  const result = friendCircleSnapshot.parse({ statistical_data: statistics, article_data: [article] })
  assert.equal(result.article_data[0].title, article.title)
  assert(!('avatar' in result.article_data[0]))
  assert.equal(friendCircleTime(result.article_data[0].created), '2026-12-03T12:34+08:00')
  assert(friendCircleSnapshot.safeParse({ statistical_data: statistics, article_data: [] }).success)
})

test('rejects failed refreshes, invalid dates and unsafe links', () => {
  assert(!friendCircleSnapshot.safeParse({
    statistical_data: { ...statistics, active_num: 0, error_num: 1 },
    article_data: []
  }).success)
  for (const invalid of [
    { link: 'javascript:alert(1)' },
    { link: 'not a URL' },
    { link: 'https://user:pass@example.com/' },
    { created: '2026-02-30 12:34' }
  ]) {
    assert(!friendCircleSnapshot.safeParse({
      statistical_data: statistics,
      article_data: [{ ...article, ...invalid }]
    }).success)
  }
})
