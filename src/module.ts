import {
  defineNuxtModule,
  addPlugin,
  createResolver,
  addServerHandler,
  addImports,
} from '@nuxt/kit'

export interface ModuleOptions {
  /**
   * Mainlayer API key. Can also be set via MAINLAYER_API_KEY environment variable.
   */
  apiKey?: string
  /**
   * Default resource ID used when no explicit resourceId is passed to composables.
   */
  resourceId?: string
  /**
   * Base URL for the Mainlayer API.
   * @default 'https://api.mainlayer.xyz'
   */
  baseUrl?: string
}

declare module '@nuxt/schema' {
  interface NuxtConfig {
    mainlayer?: ModuleOptions
  }
  interface NuxtOptions {
    mainlayer?: ModuleOptions
  }
  interface RuntimeConfig {
    mainlayer: {
      apiKey: string
      resourceId: string
      baseUrl: string
    }
  }
  interface PublicRuntimeConfig {
    mainlayer: {
      resourceId: string
      baseUrl: string
    }
  }
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'mainlayer',
    configKey: 'mainlayer',
    compatibility: {
      nuxt: '^3.0.0',
    },
  },

  defaults: {
    baseUrl: 'https://api.mainlayer.xyz',
  },

  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    // Merge options with environment variables (env vars take priority)
    const apiKey = process.env.MAINLAYER_API_KEY || options.apiKey || ''
    const resourceId = process.env.MAINLAYER_RESOURCE_ID || options.resourceId || ''
    const baseUrl = process.env.MAINLAYER_BASE_URL || options.baseUrl || 'https://api.mainlayer.xyz'

    // Private runtime config (server-side only)
    nuxt.options.runtimeConfig.mainlayer = {
      apiKey,
      resourceId,
      baseUrl,
    }

    // Public runtime config (client-accessible, no secrets)
    nuxt.options.runtimeConfig.public = nuxt.options.runtimeConfig.public || {}
    nuxt.options.runtimeConfig.public.mainlayer = {
      resourceId,
      baseUrl,
    }

    // Register the client plugin
    addPlugin(resolver.resolve('./runtime/plugin'))

    // Register auto-imported composables
    addImports([
      {
        name: 'useMainlayer',
        from: resolver.resolve('./runtime/composables/useMainlayer'),
      },
      {
        name: 'useEntitlement',
        from: resolver.resolve('./runtime/composables/useEntitlement'),
      },
    ])

    // Register server API routes
    addServerHandler({
      route: '/api/mainlayer/pay',
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/mainlayer/pay.post'),
    })

    addServerHandler({
      route: '/api/mainlayer/check',
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/mainlayer/check.get'),
    })

    // Register server middleware
    addServerHandler({
      middleware: true,
      handler: resolver.resolve('./runtime/server/middleware/mainlayer'),
    })
  },
})
