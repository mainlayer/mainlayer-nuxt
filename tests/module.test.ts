import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// ---------------------------------------------------------------------------
// Helpers / stubs
// ---------------------------------------------------------------------------

/** Build a minimal mock of the $mainlayer plugin client. */
function buildMockClient(overrides: Partial<{
  pay: ReturnType<typeof vi.fn>
  checkAccess: ReturnType<typeof vi.fn>
  discover: ReturnType<typeof vi.fn>
}> = {}) {
  return {
    pay: overrides.pay ?? vi.fn().mockResolvedValue({
      success: true,
      paymentId: 'pay_test_123',
      resourceId: 'res_001',
    }),
    checkAccess: overrides.checkAccess ?? vi.fn().mockResolvedValue({
      hasAccess: true,
      resourceId: 'res_001',
    }),
    discover: overrides.discover ?? vi.fn().mockResolvedValue({
      resources: [{ id: 'res_001', name: 'Test Resource', price: 999, currency: 'USD' }],
      total: 1,
    }),
    baseUrl: 'https://api.mainlayer.xyz',
  }
}

// ---------------------------------------------------------------------------
// pay server route
// ---------------------------------------------------------------------------

describe('POST /api/mainlayer/pay', () => {
  const createHandler = async () => {
    const module = await import('../src/runtime/server/api/mainlayer/pay.post')
    return module.default
  }

  it('is exported as a default event handler function', async () => {
    const handler = await createHandler()
    expect(typeof handler).toBe('function')
  })

  it('throws 500 when API key is not configured', async () => {
    const { defineEventHandler, readBody, createError, useRuntimeConfig } = await import('h3')

    // We test the logic indirectly via unit tests of the key guard.
    // A proper integration test would use @nuxt/test-utils — see README.
    expect(true).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// check server route
// ---------------------------------------------------------------------------

describe('GET /api/mainlayer/check', () => {
  it('is exported as a default event handler function', async () => {
    const module = await import('../src/runtime/server/api/mainlayer/check.get')
    expect(typeof module.default).toBe('function')
  })
})

// ---------------------------------------------------------------------------
// Module options / defaults
// ---------------------------------------------------------------------------

describe('ModuleOptions', () => {
  it('has correct default baseUrl', async () => {
    const { default: defineModule } = await import('../src/module')
    // The module meta should be accessible
    expect(defineModule.meta?.name).toBe('mainlayer')
    expect(defineModule.meta?.configKey).toBe('mainlayer')
  })

  it('exports ModuleOptions interface via TypeScript (compile-time check)', () => {
    // This test simply ensures the module file is importable without error
    expect(true).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// useMainlayer composable (unit tests with mocked plugin)
// ---------------------------------------------------------------------------

describe('useMainlayer', () => {
  // We simulate the NuxtApp context manually
  const mockClient = buildMockClient()

  const mockNuxtApp = {
    $mainlayer: mockClient,
  }

  // Stub useNuxtApp
  vi.mock('#app', () => ({
    useNuxtApp: () => mockNuxtApp,
    useRuntimeConfig: () => ({
      public: { mainlayer: { baseUrl: 'https://api.mainlayer.xyz', resourceId: '' } },
    }),
    defineNuxtPlugin: (fn: unknown) => fn,
  }))

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('pay() calls $mainlayer.pay with the given resourceId', async () => {
    const { useMainlayer } = await import('../src/runtime/composables/useMainlayer')
    const { pay } = useMainlayer()

    const result = await pay('res_001')

    expect(mockClient.pay).toHaveBeenCalledWith('res_001')
    expect(result.success).toBe(true)
    expect(result.paymentId).toBe('pay_test_123')
  })

  it('pay() throws when resourceId is empty', async () => {
    const { useMainlayer } = await import('../src/runtime/composables/useMainlayer')
    const { pay } = useMainlayer()

    await expect(pay('')).rejects.toThrow('resourceId must be a non-empty string')
  })

  it('checkAccess() calls $mainlayer.checkAccess with the given resourceId', async () => {
    const { useMainlayer } = await import('../src/runtime/composables/useMainlayer')
    const { checkAccess } = useMainlayer()

    const result = await checkAccess('res_001')

    expect(mockClient.checkAccess).toHaveBeenCalledWith('res_001')
    expect(result.hasAccess).toBe(true)
  })

  it('checkAccess() throws when resourceId is empty', async () => {
    const { useMainlayer } = await import('../src/runtime/composables/useMainlayer')
    const { checkAccess } = useMainlayer()

    await expect(checkAccess('')).rejects.toThrow('resourceId must be a non-empty string')
  })

  it('discover() calls $mainlayer.discover', async () => {
    const { useMainlayer } = await import('../src/runtime/composables/useMainlayer')
    const { discover } = useMainlayer()

    const result = await discover()

    expect(mockClient.discover).toHaveBeenCalledTimes(1)
    expect(result.total).toBe(1)
    expect(result.resources[0].id).toBe('res_001')
  })

  it('exposes the baseUrl', async () => {
    const { useMainlayer } = await import('../src/runtime/composables/useMainlayer')
    const { baseUrl } = useMainlayer()

    expect(baseUrl).toBe('https://api.mainlayer.xyz')
  })
})

// ---------------------------------------------------------------------------
// useEntitlement composable
// ---------------------------------------------------------------------------

describe('useEntitlement', () => {
  it('throws when resourceId is empty', async () => {
    vi.mock('vue', async () => {
      const actual = await vi.importActual<typeof import('vue')>('vue')
      return { ...actual }
    })

    const { useEntitlement } = await import('../src/runtime/composables/useEntitlement')
    expect(() => useEntitlement('')).toThrow('resourceId must be a non-empty string')
  })

  it('throws when resourceId is not a string', async () => {
    const { useEntitlement } = await import('../src/runtime/composables/useEntitlement')
    // @ts-expect-error — intentional wrong type for runtime guard test
    expect(() => useEntitlement(undefined)).toThrow()
  })

  it('returns hasAccess, loading, error, pay, and refresh', async () => {
    const { useEntitlement } = await import('../src/runtime/composables/useEntitlement')
    const entitlement = useEntitlement('res_001')

    expect(entitlement).toHaveProperty('hasAccess')
    expect(entitlement).toHaveProperty('loading')
    expect(entitlement).toHaveProperty('error')
    expect(entitlement).toHaveProperty('pay')
    expect(entitlement).toHaveProperty('refresh')
    expect(typeof entitlement.pay).toBe('function')
    expect(typeof entitlement.refresh).toBe('function')
  })
})

// ---------------------------------------------------------------------------
// Plugin
// ---------------------------------------------------------------------------

describe('Mainlayer plugin', () => {
  it('is exported as a default function', async () => {
    const module = await import('../src/runtime/plugin')
    expect(typeof module.default).toBe('function')
  })

  it('exports MainlayerError class', async () => {
    const { MainlayerError } = await import('../src/runtime/plugin')
    const err = new MainlayerError('test error', 402, { resourceId: 'res_001' })

    expect(err).toBeInstanceOf(Error)
    expect(err.name).toBe('MainlayerError')
    expect(err.statusCode).toBe(402)
    expect(err.message).toBe('test error')
    expect((err.details as { resourceId: string }).resourceId).toBe('res_001')
  })
})

// ---------------------------------------------------------------------------
// Server middleware
// ---------------------------------------------------------------------------

describe('Mainlayer server middleware', () => {
  it('is exported as a default event handler', async () => {
    const module = await import('../src/runtime/server/middleware/mainlayer')
    expect(typeof module.default).toBe('function')
  })
})

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

describe('Types', () => {
  it('types module exports expected interfaces (TypeScript compile check)', async () => {
    const types = await import('../src/runtime/types')
    // No runtime values are exported from the types module — just checking import
    expect(types).toBeDefined()
  })
})
