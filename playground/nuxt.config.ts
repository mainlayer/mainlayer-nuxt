export default defineNuxtConfig({
  modules: ['../src/module'],

  mainlayer: {
    // apiKey is read from MAINLAYER_API_KEY environment variable in production.
    // You can set it directly here for local development only.
    // apiKey: 'ml_your_key_here',
    resourceId: 'demo-resource-001',
  },

  devtools: { enabled: true },

  typescript: {
    strict: true,
  },
})
