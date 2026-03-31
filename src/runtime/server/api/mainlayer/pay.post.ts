import { defineEventHandler, readBody, createError, useRuntimeConfig } from 'h3'

interface PayRequestBody {
  resourceId: string
}

interface MainlayerPayResponse {
  success: boolean
  paymentId: string
  resourceId: string
  amount?: number
  currency?: string
  message?: string
  redirectUrl?: string
}

/**
 * POST /api/mainlayer/pay
 *
 * Server-side proxy that initiates a Mainlayer payment.
 * The API key is kept server-side and never exposed to the client.
 *
 * Request body:
 *   { resourceId: string }
 *
 * Response:
 *   MainlayerPayResponse
 */
export default defineEventHandler(async (event): Promise<MainlayerPayResponse> => {
  const config = useRuntimeConfig(event)
  const mainlayerConfig = config.mainlayer as {
    apiKey: string
    resourceId: string
    baseUrl: string
  }

  const apiKey = mainlayerConfig?.apiKey
  const baseUrl = mainlayerConfig?.baseUrl || 'https://api.mainlayer.xyz'

  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Mainlayer API key is not configured. Set MAINLAYER_API_KEY or mainlayer.apiKey.',
    })
  }

  let body: PayRequestBody
  try {
    body = await readBody<PayRequestBody>(event)
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid request body. Expected JSON with resourceId.',
    })
  }

  const resourceId = body?.resourceId || mainlayerConfig?.resourceId
  if (!resourceId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'resourceId is required in the request body.',
    })
  }

  const upstreamUrl = `${baseUrl}/v1/pay`

  let upstreamResponse: Response
  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': '@mainlayer/nuxt',
      },
      body: JSON.stringify({ resourceId }),
    })
  } catch (networkError) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Unable to reach Mainlayer API. Please try again.',
    })
  }

  let responseData: MainlayerPayResponse
  try {
    responseData = await upstreamResponse.json()
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid response from Mainlayer API.',
    })
  }

  if (!upstreamResponse.ok) {
    throw createError({
      statusCode: upstreamResponse.status,
      statusMessage: (responseData as unknown as { message?: string })?.message
        || `Mainlayer API error: ${upstreamResponse.statusText}`,
    })
  }

  return responseData
})
