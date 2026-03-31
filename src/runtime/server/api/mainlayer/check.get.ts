import { defineEventHandler, getQuery, createError, useRuntimeConfig } from 'h3'

interface MainlayerCheckResponse {
  hasAccess: boolean
  resourceId: string
  expiresAt?: string
  message?: string
}

interface MainlayerDiscoverResponse {
  resources: Array<{
    id: string
    name: string
    description?: string
    price?: number
    currency?: string
    type?: string
    metadata?: Record<string, unknown>
  }>
  total: number
}

/**
 * GET /api/mainlayer/check
 *
 * Server-side proxy for Mainlayer entitlement checks and resource discovery.
 * The API key is kept server-side and never exposed to the client.
 *
 * Query params:
 *   resourceId: string  — ID of the resource to check
 *   action?: string     — 'discover' to list all available resources
 *
 * Response:
 *   MainlayerCheckResponse | MainlayerDiscoverResponse
 */
export default defineEventHandler(
  async (event): Promise<MainlayerCheckResponse | MainlayerDiscoverResponse> => {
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

    const query = getQuery(event)
    const action = query.action as string | undefined

    // Handle resource discovery
    if (action === 'discover') {
      const upstreamUrl = `${baseUrl}/v1/resources`

      let upstreamResponse: Response
      try {
        upstreamResponse = await fetch(upstreamUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': '@mainlayer/nuxt',
          },
        })
      } catch {
        throw createError({
          statusCode: 502,
          statusMessage: 'Unable to reach Mainlayer API. Please try again.',
        })
      }

      let responseData: MainlayerDiscoverResponse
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
    }

    // Handle entitlement check
    const resourceId = (query.resourceId as string) || mainlayerConfig?.resourceId
    if (!resourceId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'resourceId query parameter is required.',
      })
    }

    const upstreamUrl = `${baseUrl}/v1/check?resourceId=${encodeURIComponent(resourceId)}`

    let upstreamResponse: Response
    try {
      upstreamResponse = await fetch(upstreamUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': '@mainlayer/nuxt',
        },
      })
    } catch {
      throw createError({
        statusCode: 502,
        statusMessage: 'Unable to reach Mainlayer API. Please try again.',
      })
    }

    let responseData: MainlayerCheckResponse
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
  },
)
