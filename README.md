# @mainlayer/nuxt

Official [Nuxt.js](https://nuxt.com) module for [Mainlayer](https://mainlayer.fr) — payment infrastructure for the modern web.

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

> **Note**: `@mainlayer/nuxt` is an official integration for Nuxt 3+. Older Nuxt 2 projects should use a custom integration.

## Setup

### 1. Configure the module

Add to `nuxt.config.ts`:

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@mainlayer/nuxt'],

  mainlayer: {
    // Optional: set via environment variable (recommended)
    // apiKey: process.env.MAINLAYER_API_KEY,

    // Optional: default resource ID for composables
    resourceId: 'your-default-resource-id',

    // Optional: override the API base URL (default: https://api.mainlayer.fr)
    baseUrl: process.env.MAINLAYER_BASE_URL,
  },
})
```

### 2. Set environment variables

Create `.env.local` (never commit to version control):

```bash
# .env.local
MAINLAYER_API_KEY=ml_live_your_key_here
```

The module automatically reads `MAINLAYER_API_KEY` and `MAINLAYER_RESOURCE_ID` from your environment.

---

## Composables

### `useMainlayer()`

Low-level composable for direct API access. Use this for custom payment flows.

```vue
<script setup lang="ts">
import { useMainlayer } from '@mainlayer/nuxt'

const { pay, checkAccess, discover } = useMainlayer()

// Initiate a payment
const handlePayment = async () => {
  try {
    const result = await pay('your-resource-id')
    if (result.success) {
      console.log('Payment successful! ID:', result.paymentId)
      // Navigate user or unlock content here
    }
  } catch (error) {
    console.error('Payment failed:', error.message)
  }
}

// Check if the current user has access
const checkUserAccess = async () => {
  const { hasAccess, expiresAt } = await checkAccess('your-resource-id')
  if (hasAccess) {
    console.log(`Access granted until ${expiresAt}`)
  }
}

// List available resources
const listResources = async () => {
  const { resources, total } = await discover()
  console.log(`Found ${total} resources available`)
}
</script>

<template>
  <button @click="handlePayment">Unlock Premium</button>
</template>
```

#### Methods

| Method | Signature | Description |
|---|---|---|
| `pay` | `(resourceId: string) => Promise<PaymentResult>` | Initiate a payment for a resource. Resolves after payment succeeds. |
| `checkAccess` | `(resourceId: string) => Promise<AccessResult>` | Check whether the current session has active access. |
| `discover` | `() => Promise<DiscoverResult>` | List all available resources from the authenticated Mainlayer account. |

---

### `useEntitlement(resourceId)`

Recommended for paywall pages. Automatically checks access on mount and provides reactive state.

```vue
<script setup lang="ts">
import { useEntitlement } from '@mainlayer/nuxt'

const { hasAccess, loading, error, pay, refresh } = useEntitlement('premium-feature-123')

// Manually refresh access status
const handleRefresh = async () => {
  await refresh()
}

// Initiate payment (auto-refreshes access status)
const handlePayment = async () => {
  try {
    const result = await pay()
    if (result.success) {
      // Access automatically re-checked; hasAccess will update reactively
      console.log('Payment successful!')
    }
  } catch (err) {
    console.error('Payment failed:', err.message)
  }
}
</script>

<template>
  <!-- Loading state -->
  <div v-if="loading" class="flex items-center gap-2">
    <div class="spinner" />
    Checking your access...
  </div>

  <!-- Access granted -->
  <div v-else-if="hasAccess" class="premium-content">
    <h1>Premium Content</h1>
    <p>Welcome! You have full access to this feature.</p>
    <button @click="handleRefresh">Refresh Access Status</button>
  </div>

  <!-- Access denied -->
  <div v-else class="paywall">
    <h2>Unlock Premium Content</h2>
    <p v-if="error" class="error">{{ error.message }}</p>
    <button @click="handlePayment" :disabled="loading">Unlock for $4.99</button>
  </div>
</template>

<style scoped>
.premium-content {
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.paywall {
  padding: 2rem;
  border: 2px solid #ddd;
  border-radius: 8px;
  text-align: center;
}

.error {
  color: #dc2626;
  margin-top: 1rem;
}
</style>
```

#### Return value

| Property | Type | Description |
|---|---|---|
| `hasAccess` | `Readonly<Ref<boolean>>` | Whether the user currently has access. Updates automatically after payment. |
| `loading` | `Readonly<Ref<boolean>>` | True while checking access or processing payment. Use to show spinners. |
| `error` | `Readonly<Ref<Error \| null>>` | Any error from the last operation. `null` if successful. |
| `pay` | `() => Promise<PaymentResult>` | Initiate payment. Auto-refreshes `hasAccess` on success. |
| `refresh` | `() => Promise<void>` | Manually re-check access status (useful for polling or refresh buttons). |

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
| `baseUrl` | `string` | `https://api.mainlayer.fr` | Override the Mainlayer API base URL. |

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

Built with [Mainlayer](https://mainlayer.fr) — payment infrastructure for the modern web.
