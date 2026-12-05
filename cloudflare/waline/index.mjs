import { createWalineWorker } from '@waline/worker'

const waline = createWalineWorker({
  adminAssetUrl: 'https://cdn.jsdelivr.net/npm/@waline/admin@0.36.2'
})

export default {
  fetch(request, env, context) {
    if (!env.JWT_TOKEN || env.JWT_TOKEN.length < 32) {
      return new Response('Comments are unavailable.', { status: 503 })
    }
    return waline.fetch(request, env, context)
  }
}
