function httpsUrl(value: string | undefined) {
  if (!value) return
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash) {
      return url.href
    }
  } catch {
    // Invalid configuration leaves the service disabled.
  }
}

export const walineServer = httpsUrl(import.meta.env.PUBLIC_WALINE_SERVER_URL)
const umamiScript = httpsUrl(import.meta.env.PUBLIC_UMAMI_SCRIPT_URL)
const websiteId = import.meta.env.PUBLIC_UMAMI_WEBSITE_ID

export const umami = import.meta.env.PROD && umamiScript && typeof websiteId === 'string' &&
  /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(websiteId)
  ? { script: umamiScript, websiteId }
  : undefined
