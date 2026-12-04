import { readFileSync } from 'node:fs'
import { friendCircleSnapshot } from '../src/data/friend-circle.ts'

if (process.argv.length !== 3) {
  console.error('Usage: bun scripts/import-friend-circle.mjs /path/to/all.json')
  process.exit(1)
}

try {
  const input = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  const { article_data, statistical_data } = friendCircleSnapshot.parse(input)
  article_data.sort((a, b) => b.created.localeCompare(a.created))
  const seen = new Set()
  const articles = article_data.filter(({ link }) => {
    if (seen.has(link)) return false
    seen.add(link)
    return true
  })
  console.log(JSON.stringify({ statistical_data, article_data: articles.slice(0, 12) }, null, 2))
} catch {
  console.error('Friend Circle Lite output is invalid or a feed failed. Keep the previous snapshot.')
  process.exit(1)
}
