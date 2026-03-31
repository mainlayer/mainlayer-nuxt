import { ref, readonly, onMounted } from 'vue'
import { useNuxtApp } from '#app'
import type { PaymentResult, AccessResult } from '../types'

export interface EntitlementState {
  /** Whether the current user has access to the resource. */
  hasAccess: Readonly<ReturnType<typeof ref<boolean>>>
  /** True while the access check is in progress. */
  loading: Readonly<ReturnType<typeof ref<boolean>>>
  /** Error from the last access check or payment attempt, if any. */
  error: Readonly<ReturnType<typeof ref<Error | null>>>
  /** Initiate a payment for this resource. */
  pay: () => Promise<PaymentResult>
  /** Re-run the access check manually. */
  refresh: () => Promise<void>
}

/**
 * useEntitlement composable
 *
 * Provides reactive access state for a specific resource. Automatically
 * checks access on mount and exposes a `pay` method to trigger payment.
 *
 * @param resourceId - The Mainlayer resource ID to check entitlement for.
 *
 * @example
 * ```vue
 * <script setup>
 * const { hasAccess, loading, pay } = useEntitlement('premium-feature-123')
 * </script>
 *
 * <template>
 *   <div v-if="loading">Checking access...</div>
 *   <div v-else-if="hasAccess">You have access!</div>
 *   <button v-else @click="pay">Unlock for $9.99</button>
 * </template>
 * ```
 */
export const useEntitlement = (resourceId: string): EntitlementState => {
  if (!resourceId || typeof resourceId !== 'string') {
    throw new Error('useEntitlement: resourceId must be a non-empty string')
  }

  const nuxtApp = useNuxtApp()
  const $mainlayer = nuxtApp.$mainlayer as {
    pay: (resourceId: string) => Promise<PaymentResult>
    checkAccess: (resourceId: string) => Promise<AccessResult>
  }

  const hasAccess = ref<boolean>(false)
  const loading = ref<boolean>(true)
  const error = ref<Error | null>(null)

  /**
   * Perform the access check against the Mainlayer API.
   */
  const refresh = async (): Promise<void> => {
    loading.value = true
    error.value = null

    try {
      const result = await $mainlayer.checkAccess(resourceId)
      hasAccess.value = result.hasAccess
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
      hasAccess.value = false
    } finally {
      loading.value = false
    }
  }

  /**
   * Initiate payment for this resource, then re-check access.
   */
  const pay = async (): Promise<PaymentResult> => {
    loading.value = true
    error.value = null

    try {
      const result = await $mainlayer.pay(resourceId)

      if (result.success) {
        // Re-verify access after successful payment
        await refresh()
      } else {
        loading.value = false
      }

      return result
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
      loading.value = false
      throw err
    }
  }

  // Check access automatically when the component mounts
  onMounted(() => {
    refresh()
  })

  return {
    hasAccess: readonly(hasAccess),
    loading: readonly(loading),
    error: readonly(error),
    pay,
    refresh,
  }
}
