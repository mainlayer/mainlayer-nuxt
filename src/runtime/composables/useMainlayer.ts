import { useNuxtApp } from '#app'
import type { PaymentResult, AccessResult, DiscoverResult } from '../types'

/**
 * useMainlayer composable
 *
 * Provides core Mainlayer payment methods for use in Vue components and pages.
 *
 * @example
 * ```vue
 * <script setup>
 * const { pay, checkAccess, discover } = useMainlayer()
 *
 * const handlePurchase = async () => {
 *   const result = await pay('resource-id-here')
 *   if (result.success) {
 *     console.log('Payment successful:', result.paymentId)
 *   }
 * }
 * </script>
 * ```
 */
export const useMainlayer = () => {
  const nuxtApp = useNuxtApp()
  const $mainlayer = nuxtApp.$mainlayer as {
    pay: (resourceId: string) => Promise<PaymentResult>
    checkAccess: (resourceId: string) => Promise<AccessResult>
    discover: () => Promise<DiscoverResult>
    baseUrl: string
  }

  /**
   * Initiate a payment for the given resource.
   *
   * @param resourceId - The ID of the resource to pay for.
   * @returns A PaymentResult with success status and payment details.
   * @throws {MainlayerError} if the payment request fails.
   *
   * @example
   * ```typescript
   * const result = await pay('premium-feature-123')
   * if (result.redirectUrl) {
   *   window.location.href = result.redirectUrl
   * }
   * ```
   */
  const pay = async (resourceId: string): Promise<PaymentResult> => {
    if (!resourceId || typeof resourceId !== 'string') {
      throw new Error('useMainlayer: resourceId must be a non-empty string')
    }
    return $mainlayer.pay(resourceId)
  }

  /**
   * Check whether the current user/session has access to the given resource.
   *
   * @param resourceId - The ID of the resource to check access for.
   * @returns An AccessResult with hasAccess boolean and optional expiry.
   * @throws {MainlayerError} if the check request fails.
   *
   * @example
   * ```typescript
   * const { hasAccess } = await checkAccess('premium-feature-123')
   * if (!hasAccess) {
   *   await pay('premium-feature-123')
   * }
   * ```
   */
  const checkAccess = async (resourceId: string): Promise<AccessResult> => {
    if (!resourceId || typeof resourceId !== 'string') {
      throw new Error('useMainlayer: resourceId must be a non-empty string')
    }
    return $mainlayer.checkAccess(resourceId)
  }

  /**
   * Discover available resources from the Mainlayer API.
   *
   * @returns A DiscoverResult with an array of available resources.
   * @throws {MainlayerError} if the discovery request fails.
   *
   * @example
   * ```typescript
   * const { resources } = await discover()
   * resources.forEach(r => console.log(r.name, r.price))
   * ```
   */
  const discover = async (): Promise<DiscoverResult> => {
    return $mainlayer.discover()
  }

  return {
    pay,
    checkAccess,
    discover,
    baseUrl: $mainlayer.baseUrl,
  }
}
