const site = 'https://ychub.xyz'
const pages = 'https://yuchen-06.github.io'
const association = 'https://matheco.ychub.xyz'
const immutableAsset = /^\/_astro\/[a-zA-Z0-9_.-]+\.[\w-]{8,}\.[a-z0-9]+$/

function withOrigin(url, origin) {
  url.host = new URL(origin).host
  url.protocol = 'https:'
  return url
}

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (/^\/(?:admin|api\/admin)(?:\/|$)/.test(url.pathname)) {
      return Response.redirect(withOrigin(url, association), 302)
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    }
    if (url.hostname === 'www.ychub.xyz') {
      return Response.redirect(withOrigin(url, site), 302)
    }

    const headers = new Headers()
    for (const name of ['accept', 'if-modified-since', 'if-none-match', 'range']) {
      const value = request.headers.get(name)
      if (value) headers.set(name, value)
    }
    const versioned = immutableAsset.test(url.pathname)
    const response = await fetch(withOrigin(url, pages), {
      method: request.method,
      headers,
      redirect: 'manual',
      ...(versioned && !headers.has('range')
        ? { cf: { cacheEverything: true, cacheTtlByStatus: { 200: 86400, '400-599': -1 } } }
        : {})
    })
    const location = response.headers.get('location')
    if (location && [301, 302, 303, 307, 308].includes(response.status)) {
      const destination = new URL(location, url)
      if (destination.origin === pages) {
        return Response.redirect(withOrigin(destination, site), response.status)
      }
    }
    const result = new Response(response.body, response)
    if (versioned && (result.status >= 400 || [200, 206, 304].includes(result.status))) {
      result.headers.set('Cache-Control', result.status >= 400 ? 'no-store' : 'public, max-age=31536000, immutable')
    }
    result.headers.set('X-Content-Type-Options', 'nosniff')
    if (result.headers.get('Content-Type')?.includes('text/html')) {
      result.headers.set('X-Frame-Options', 'DENY')
      result.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
      result.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
      result.headers.append('Content-Security-Policy', "frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
    }
    return result
  }
}
