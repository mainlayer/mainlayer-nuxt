# @mainlayer/nuxt

Official [Nuxt.js](https://nuxt.com) module for [Mainlayer](https://mainlayer.xyz) — payment infrastructure for the modern web.

Accept payments and enforce paywalls in your Nuxt 3 application with a single composable. API keys stay server-side, access checks are reactive, and server routes are registered automatically.

---

## Installation

```bash
npm install @mainlayer/nuxt
# or
pnpm add @mainlayer/nuxt
# or
yarn add @mainlayer/nuxt
```

---

## Setup

Add the module to `nuxt.config.ts`:

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@mainlayer/nuxt'],

  mainlayer: {
    // Recommended: set via environment variable (never commit your key)
    // apiKey: process.env.MAINLAYER_API_KEY,

    // Optional default resource ID used when none is passed to composables
    resourceId: 'your-resource-id',
  },
})
```

Set your API key as an environment variable:

```bash
# .env (never commit this file)
MAINLAYER_API_KEY=ml_live_your_key_here
```

The module reads `MAINLAYER_API_KEY` automatically — no extra configuration required.

---

## Composables

### `useMainlayer()`

Provides direct access to the Mainlayer payment methods.

```vue
<script setup lang="ts">
const { pay, checkAccess, discover } = useMainlayer()

// Initiate a payment
const result = await pay('your-resource-id')
if (result.success) {
  console.log('Payment ID:', result.paymentId)
}

// Check if the current user has access
const { hasAccess } = await checkAccess('your-resource-id')
if (!hasAccess) {
  await pay('your-resource-id')
}

// List available resources
const { resources } = await discover()
resources.forEach(r => console.log(r.name, r.price))
</script>
```

#### Methods

| Method | Signature | Description |
|---|---|---|
| `pay` | `(resourceId: string) => Promise<PaymentResult>` | Initiate a payment for a resource. |
| `checkAccess` | `(resourceId: string) => Promise<AccessResult>` | Check whether the current session has access. |
| `discover` | `() => Promise<DiscoverResult>` | List all available resources from your Mainlayer account. |

---

### `useEntitlement(resourceId)`

Reactive composable that automatically checks access on mount and exposes a `pay` method. The recommended approach for paywall pages.

```vue
<script setup lang="ts">
const { hasAccess, loading, error, pay, refresh } = useEntitlement('your-resource-id')
</script>

<template>
  <div v-if="loading">Checking access...</div>

  <div v-else-if="hasAccess">
    <h1>Welcome! You have access.</h1>
    <!-- Your premium content here -->
  </div>

  <div v-else>
    <p>This content requires a Mainlayer entitlement.</p>
    <button @click="pay">Unlock Access</button>
  </div>
</template>
```

#### Return value

| Property | Type | Description |
|---|---|---|
| `hasAccess` | `Readonly<Ref<boolean>>` | Whether the user currently has access. |
| `loading` | `Readonly<Ref<boolean>>` | True while checking access or processing payment. |
| `error` | `Readonly<Ref<Error \| null>>` | Any error from the last access check. |
| `pay` | `() => Promise<PaymentResult>` | Initiate payment, then re-verify access automatically. |
| `refresh` | `() => Promise<void>` | Re-run the access check manually. |

---

## Global `$mainlayer`

The module provides `$mainlayer` globally via the Nuxt plugin, accessible in any component:

```vue
<script setup lang="ts">
const { $mainlayer } = useNuxtApp()

await $mainlayer.pay('resource-id')
await $mainlayer.checkAccess('resource-id')
await $mainlayer.discover()
</script>
```

---

## Server Routes

The module automatically registers two server-side API routes. Your API key is used exclusively on the server — it is never sent to the browser.

### `POST /api/mainlayer/pay`

Initiates a payment. Proxies to the Mainlayer API with your server-side key.

**Request body:**
```json
{ "resourceId": "your-resource-id" }
```

**Response:**
```json
{
  "success": true,
  "paymentId": "pay_xxx",
  "resourceId": "your-resource-id",
  "redirectUrl": "https://..."
}
```

### `GET /api/mainlayer/check`

Checks entitlement or discovers resources.

**Query params:**
- `resourceId` — Resource to check access for.
- `action=discover` — List all available resources instead.

**Response (access check):**
```json
{
  "hasAccess": true,
  "resourceId": "your-resource-id",
  "expiresAt": "2026-12-31T00:00:00Z"
}
```

---

## Server Middleware

The module registers server middleware that enforces paywalls on any route that includes the `x-mainlayer-resource` request header. To protect an API route, the caller must also supply a valid `x-mainlayer-token` (or `Authorization: Bearer <token>`) header.

```typescript
// Example: protecting a custom server route
// server/api/protected-data.get.ts
export default defineEventHandler(async (event) => {
  // The Mainlayer middleware has already verified the token by the time
  // this handler runs — no additional checks required.
  return { secret: 'This data is protected.' }
})
```

Call it from the client:

```typescript
const { pay } = useMainlayer()
const payment = await pay('protected-resource')

// Use the token from the payment result to access protected routes
const data = await $fetch('/api/protected-data', {
  headers: {
    'x-mainlayer-resource': 'protected-resource',
    'x-mainlayer-token': payment.token,
  },
})
```

If the token is absent or invalid, the middleware returns `402 Payment Required`.

---

## Module Options

| Option | Type | Default | Description |
|---|---|---|---|
| `apiKey` | `string` | `process.env.MAINLAYER_API_KEY` | Your Mainlayer API key (server-only). |
| `resourceId` | `string` | `process.env.MAINLAYER_RESOURCE_ID` | Default resource ID. |
| `baseUrl` | `string` | `https://api.mainlayer.xyz` | Override the Mainlayer API base URL. |

Environment variables always take precedence over `nuxt.config.ts` values.

---

## Error Handling

All composables and the global client throw `MainlayerError` on failure:

```typescript
import { MainlayerError } from '@mainlayer/nuxt/runtime'

try {
  await pay('resource-id')
} catch (err) {
  if (err instanceof MainlayerError) {
    console.error(err.message)      // Human-readable message
    console.error(err.statusCode)   // HTTP status code (402, 403, etc.)
    console.error(err.details)      // Raw API error body
  }
}
```

---

## TypeScript

The module is fully typed. All public interfaces are exported:

```typescript
import type {
  ModuleOptions,
  PaymentResult,
  AccessResult,
  DiscoverResult,
  Resource,
  MainlayerClient,
} from '@mainlayer/nuxt'
```

---

## Development

```bash
# Install dependencies
npm install

# Generate module stubs (required before first dev run)
npm run dev:prepare

# Start the playground
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Build the module
npm run build

# Type-check
npm run type-check
```

---

## License

MIT — see [LICENSE](./LICENSE) for details.

---

Built with [Mainlayer](https://mainlayer.xyz) — payment infrastructure for the modern web.
