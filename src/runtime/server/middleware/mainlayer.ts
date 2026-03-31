import {
  defineEventHandler,
  getRequestHeader,
  sendError,
  createError,
  useRuntimeConfig,
  getRequestURL,
} from 'h3'

/**
 * Mainlayer server middleware
 *
 * Enforces paywall access on routes that include the `x-mainlayer-resource`
 * request header or are configured as protected. Protected routes must supply
 * a valid Bearer token issued by Mainlayer.
 *
 * Routes are protected when the request includes:
 *   - Header: `x-mainlayer-resource: <resourceId>`
 *   - Header: `x-mainlayer-token: <access_token>`
 *
 * If the token is absent or invalid the middleware returns 402 Payment Required.
 *
 * The middleware skips:
 *   - The Mainlayer API proxy routes themselves (/api/mainlayer/*)
 *   - Any route that does not include the x-mainlayer-resource header
 */
export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  const pathname = url?.pathname || ''

  // Never gate the Mainlayer API proxy routes — that would create a loop
  if (pathname.startsWith('/api/mainlayer')) {
    return
  }

  const resourceId = getRequestHeader(event, 'x-mainlayer-resource')

  // Only apply paywall logic when the resource header is present
  if (!resourceId) {
    return
  }

  const token = getRequestHeader(event, 'x-mainlayer-token')
    || getRequestHeader(event, 'authorization')?.replace(/^Bearer\s+/i, '')

  if (!token) {
    return sendError(
      event,
      createError({
        statusCode: 402,
        statusMessage: 'Payment Required',
        data: {
          resourceId,
          message: 'Access token is missing. Please complete payment to obtain an access token.',
          paymentUrl: '/api/mainlayer/pay',
        },
      }),
    )
  }

  const config = useRuntimeConfig(event)
  const mainlayerConfig = config.mainlayer as {
    apiKey: string
    baseUrl: string
  }

  const apiKey = mainlayerConfig?.apiKey
  const baseUrl = mainlayerConfig?.baseUrl || 'https://api.mainlayer.xyz'

  if (!apiKey) {
    // Cannot validate without an API key — let the request through and
    // allow downstream handlers to deal with authorization.
    console.warn('[mainlayer] Skipping middleware: MAINLAYER_API_KEY not configured.')
    return
  }

  // Verify the token against the Mainlayer API
  let isValid = false
  try {
    const verifyResponse = await fetch(
      `${baseUrl}/v1/check?resourceId=${encodeURIComponent(resourceId)}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'x-mainlayer-token': token,
          'Content-Type': 'application/json',
          'User-Agent': '@mainlayer/nuxt',
        },
      },
    )

    if (verifyResponse.ok) {
      const data = await verifyResponse.json() as { hasAccess?: boolean }
      isValid = data?.hasAccess === true
    }
  } catch {
    // Network error: fail open (let request through) to avoid blocking
    // legitimate traffic when the Mainlayer API is temporarily unavailable.
    console.error('[mainlayer] Middleware: could not reach Mainlayer API — failing open.')
    return
  }

  if (!isValid) {
    return sendError(
      event,
      createError({
        statusCode: 402,
        statusMessage: 'Payment Required',
        data: {
          resourceId,
          message: 'Your access token is invalid or expired. Please renew your payment.',
          paymentUrl: '/api/mainlayer/pay',
        },
      }),
    )
  }

  // Token is valid — allow the request to continue
})
