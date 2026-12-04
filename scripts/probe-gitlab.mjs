const profile = getProfile(process.env.GITLAB_PROFILE_URL)

function getProfile(value) {
  try {
    const url = new URL(value)
    if (
      url.protocol === 'https:' &&
      !url.username && !url.password && !url.search && !url.hash &&
      /^\/[a-z0-9_][a-z0-9_.-]*\/?$/i.test(url.pathname)
    ) return url
  } catch {
    // Report a fixed message without including the input URL.
  }
  return undefined
}

async function status(url) {
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(8_000)
    })
    await response.body?.cancel()
    return response.status
  } catch {
    return 'unreachable'
  }
}

if (!profile) {
  console.error('Set GITLAB_PROFILE_URL to an HTTPS GitLab user profile.')
  process.exitCode = 1
} else {
  const username = profile.pathname.split('/')[1]
  const users = new URL('/api/v4/users', profile)
  users.searchParams.set('username', username)
  const endpoints = [
    ['Profile', profile],
    ['Contribution calendar', new URL(`/users/${username}/calendar.json`, profile)],
    ['User lookup', users],
    ['Instance version', new URL('/api/v4/version', profile)]
  ]
  const statuses = await Promise.all(endpoints.map(([, url]) => status(url)))
  endpoints.forEach(([name], index) => console.log(`${name}: ${statuses[index]}`))
  console.log('This probe reports reachability and anonymous HTTP status. Public project scope requires separate verification.')
}
