/**
 * Minimal stub for #app (Nuxt runtime) used during unit testing.
 * This allows composables to be tested in a plain Node/Vitest environment
 * without requiring a full Nuxt application context.
 */
import { vi } from 'vitest'
import { ref, readonly, onMounted } from 'vue'

const mockClient = {
  pay: vi.fn().mockResolvedValue({
    success: true,
    paymentId: 'pay_test_123',
    resourceId: 'res_001',
  }),
  checkAccess: vi.fn().mockResolvedValue({
    hasAccess: true,
    resourceId: 'res_001',
  }),
  discover: vi.fn().mockResolvedValue({
    resources: [{ id: 'res_001', name: 'Test Resource', price: 999, currency: 'USD' }],
    total: 1,
  }),
  baseUrl: 'https://api.mainlayer.xyz',
}

export function useNuxtApp() {
  return {
    $mainlayer: mockClient,
  }
}

export function useRuntimeConfig() {
  return {
    public: {
      mainlayer: {
        baseUrl: 'https://api.mainlayer.xyz',
        resourceId: '',
      },
    },
    mainlayer: {
      apiKey: 'test_api_key',
      resourceId: '',
      baseUrl: 'https://api.mainlayer.xyz',
    },
  }
}

export function defineNuxtPlugin(fn: unknown) {
  return fn
}

export { ref, readonly, onMounted }
export { vi as _vi_internal_mock_client, mockClient as _mock_client }
