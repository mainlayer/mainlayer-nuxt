import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.d.ts', 'node_modules', 'dist'],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 60,
        statements: 70,
      },
    },
  },
  resolve: {
    alias: {
      // Stub Nuxt-specific module paths so tests run in plain Node
      '#app': new URL('./tests/__mocks__/nuxt-app.ts', import.meta.url).pathname,
      'h3': 'h3',
    },
  },
})
