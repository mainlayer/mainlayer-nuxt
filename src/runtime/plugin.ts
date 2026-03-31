import { defineNuxtPlugin, useRuntimeConfig } from '#app'
import type { MainlayerClient } from './types'

/**
 * Mainlayer Nuxt plugin.
 * Provides $mainlayer globally for use in components and pages.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const publicConfig = config.public.mainlayer as { resourceId: string; baseUrl: string }

  const baseUrl = publicConfig?.baseUrl || 'https://api.mainlayer.xyz'

  /**
   * Make an authenticated request through the Nuxt server routes,
   * which proxy to the Mainlayer API with the private API key.
   */
  async function serverRequest<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: response.statusText }))
      throw new MainlayerError(
        errorBody?.message || `Request failed with status ${response.status}`,
        response.status,
        errorBody,
      )
    }

    return response.json()
  }

  const mainlayer: MainlayerClient = {
    /**
     * Initiate a payment for a resource. Calls the server-side proxy route.
     */
    async pay(resourceId: string) {
      return serverRequest('/api/mainlayer/pay', {
        method: 'POST',
        body: JSON.stringify({ resourceId }),
      })
    },

    /**
     * Check whether the current session has access to a resource.
     */
    async checkAccess(resourceId: string) {
      const url = `/api/mainlayer/check?resourceId=${encodeURIComponent(resourceId)}`
      return serverRequest(url, { method: 'GET' })
    },

    /**
     * Discover available resources from the Mainlayer API.
     */
    async discover() {
      return serverRequest('/api/mainlayer/check?action=discover', { method: 'GET' })
    },

    /**
     * The public base URL (no API key exposed).
     */
    baseUrl,
  }

  return {
    provide: {
      mainlayer,
    },
  }
})

export class MainlayerError extends Error {
  public readonly statusCode: number
  public readonly details: unknown

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message)
    this.name = 'MainlayerError'
    this.statusCode = statusCode
    this.details = details
  }
}
