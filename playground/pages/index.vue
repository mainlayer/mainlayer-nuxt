<script setup lang="ts">
import { ref, onMounted } from 'vue'

const { discover } = useMainlayer()

const resources = ref<Array<{ id: string; name: string; description?: string; price?: number; currency?: string }>>([])
const loadingResources = ref(true)
const discoverError = ref<string | null>(null)

onMounted(async () => {
  try {
    const result = await discover()
    resources.value = result.resources
  } catch (err) {
    discoverError.value = err instanceof Error ? err.message : 'Failed to load resources.'
  } finally {
    loadingResources.value = false
  }
})

const formatPrice = (price?: number, currency?: string) => {
  if (price == null) return 'Free'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(price / 100)
}
</script>

<template>
  <div>
    <section class="hero">
      <h1 class="hero-title">Mainlayer Nuxt Module</h1>
      <p class="hero-subtitle">
        Accept payments in your Nuxt application with a single composable.
        No complex setup, no exposed secrets — just clean, idiomatic Vue.
      </p>
      <div class="hero-actions">
        <NuxtLink to="/premium" class="btn btn--primary">Try Premium Page</NuxtLink>
        <a
          href="https://github.com/mainlayer/mainlayer-nuxt"
          target="_blank"
          rel="noopener"
          class="btn btn--secondary"
        >View on GitHub</a>
      </div>
    </section>

    <section class="features">
      <h2 class="section-title">Features</h2>
      <div class="feature-grid">
        <div class="feature-card">
          <div class="feature-icon">&#9881;</div>
          <h3>Zero Config</h3>
          <p>One module, one API key. Everything else is automatic — server routes, composables, middleware.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">&#128274;</div>
          <h3>Secure by Default</h3>
          <p>API keys never touch the browser. All Mainlayer calls are proxied through server-side routes.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">&#9889;</div>
          <h3>Reactive Composables</h3>
          <p><code>useEntitlement()</code> gives you reactive <code>hasAccess</code> and <code>loading</code> state out of the box.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">&#128101;</div>
          <h3>Server Middleware</h3>
          <p>Protect any API route with a paywall using the built-in server middleware — no extra code needed.</p>
        </div>
      </div>
    </section>

    <section class="resources">
      <h2 class="section-title">Available Resources</h2>

      <div v-if="loadingResources" class="loading">
        <span class="spinner" aria-label="Loading resources"></span>
        Fetching resources from Mainlayer API...
      </div>

      <div v-else-if="discoverError" class="error-banner">
        <strong>Could not load resources:</strong> {{ discoverError }}
      </div>

      <div v-else-if="resources.length === 0" class="empty-state">
        No resources found. Configure your Mainlayer account to add resources.
      </div>

      <div v-else class="resource-list">
        <div v-for="resource in resources" :key="resource.id" class="resource-card">
          <div class="resource-info">
            <h3>{{ resource.name }}</h3>
            <p v-if="resource.description">{{ resource.description }}</p>
            <code class="resource-id">{{ resource.id }}</code>
          </div>
          <div class="resource-price">{{ formatPrice(resource.price, resource.currency) }}</div>
        </div>
      </div>
    </section>

    <section class="code-example">
      <h2 class="section-title">Quick Start</h2>
      <pre class="code-block"><code>// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@mainlayer/nuxt'],
  mainlayer: {
    // apiKey set via MAINLAYER_API_KEY env var
    resourceId: 'your-resource-id',
  },
})

// pages/premium.vue
&lt;script setup&gt;
const { hasAccess, loading, pay } = useEntitlement('your-resource-id')
&lt;/script&gt;

&lt;template&gt;
  &lt;div v-if="loading"&gt;Checking access...&lt;/div&gt;
  &lt;div v-else-if="hasAccess"&gt;Welcome! You have access.&lt;/div&gt;
  &lt;button v-else @click="pay"&gt;Unlock Content&lt;/button&gt;
&lt;/template&gt;</code></pre>
    </section>
  </div>
</template>

<style scoped>
.hero {
  text-align: center;
  padding: 3rem 0 4rem;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1.125rem;
  color: #6b7280;
  max-width: 560px;
  margin: 0 auto 2rem;
}

.hero-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.625rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
}

.btn--primary { background: #6366f1; color: #fff; }
.btn--primary:hover { background: #4f46e5; transform: translateY(-1px); }
.btn--secondary { background: #fff; color: #374151; border: 1px solid #d1d5db; }
.btn--secondary:hover { background: #f9fafb; }

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: #111827;
}

.features { margin-bottom: 3.5rem; }

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.feature-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
}

.feature-icon { font-size: 1.75rem; margin-bottom: 0.75rem; }
.feature-card h3 { font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; }
.feature-card p { font-size: 0.875rem; color: #6b7280; }
.feature-card code { background: #f3f4f6; padding: 0.1em 0.35em; border-radius: 4px; font-size: 0.8em; }

.resources { margin-bottom: 3.5rem; }

.loading {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #6b7280;
  padding: 2rem;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e5e7eb;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.error-banner {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  padding: 1rem 1.25rem;
  border-radius: 8px;
}

.empty-state {
  text-align: center;
  color: #9ca3af;
  padding: 3rem;
  border: 2px dashed #e5e7eb;
  border-radius: 12px;
}

.resource-list { display: flex; flex-direction: column; gap: 0.75rem; }

.resource-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1.25rem 1.5rem;
  gap: 1rem;
}

.resource-info h3 { font-size: 1rem; font-weight: 600; margin-bottom: 0.25rem; }
.resource-info p { font-size: 0.875rem; color: #6b7280; margin-bottom: 0.5rem; }
.resource-id { font-size: 0.75rem; background: #f3f4f6; padding: 0.2em 0.5em; border-radius: 4px; color: #374151; }
.resource-price { font-weight: 700; font-size: 1.125rem; color: #6366f1; white-space: nowrap; }

.code-example { margin-bottom: 2rem; }

.code-block {
  background: #1e1e2e;
  color: #cdd6f4;
  padding: 1.5rem;
  border-radius: 12px;
  overflow-x: auto;
  font-size: 0.85rem;
  line-height: 1.7;
  font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
}
</style>
