<script setup lang="ts">
import { ref } from 'vue'

// Demonstrate useEntitlement with a specific resource ID.
// In a real app this ID would come from your Mainlayer dashboard.
const RESOURCE_ID = 'demo-premium-content-001'

const { hasAccess, loading, error, pay, refresh } = useEntitlement(RESOURCE_ID)

const paying = ref(false)
const payResult = ref<{ success: boolean; message?: string; paymentId?: string } | null>(null)
const payError = ref<string | null>(null)

async function handlePay() {
  paying.value = true
  payResult.value = null
  payError.value = null

  try {
    const result = await pay()
    payResult.value = result

    if (result.redirectUrl) {
      window.location.href = result.redirectUrl
    }
  } catch (err) {
    payError.value = err instanceof Error ? err.message : 'Payment failed. Please try again.'
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <div class="premium-page">
    <div class="page-header">
      <NuxtLink to="/" class="back-link">&#8592; Back to home</NuxtLink>
      <h1 class="page-title">Premium Content</h1>
      <p class="page-subtitle">Demonstrating <code>useEntitlement('{{ RESOURCE_ID }}')</code></p>
    </div>

    <!-- Loading state -->
    <div v-if="loading && !paying" class="state-card state-card--loading">
      <span class="spinner" aria-label="Checking access"></span>
      <div>
        <strong>Checking access...</strong>
        <p>Verifying your entitlement with Mainlayer.</p>
      </div>
    </div>

    <!-- Error state from access check -->
    <div v-else-if="error && !hasAccess" class="state-card state-card--error">
      <div class="state-icon">&#9888;</div>
      <div>
        <strong>Could not verify access</strong>
        <p>{{ error.message }}</p>
        <button class="btn btn--outline" @click="refresh">Try again</button>
      </div>
    </div>

    <!-- Access granted -->
    <template v-else-if="hasAccess">
      <div class="state-card state-card--success">
        <div class="state-icon">&#10003;</div>
        <div>
          <strong>Access granted</strong>
          <p>You have an active entitlement for this resource.</p>
        </div>
      </div>

      <div class="premium-content">
        <h2>Your Premium Content</h2>
        <p>
          This content is protected by Mainlayer. Only users with a valid
          entitlement for resource <code>{{ RESOURCE_ID }}</code> can see it.
        </p>
        <div class="content-cards">
          <div class="content-card">
            <h3>Advanced Analytics</h3>
            <p>Deep insights and custom reports available exclusively to premium members.</p>
          </div>
          <div class="content-card">
            <h3>Priority Support</h3>
            <p>Get responses within 2 hours from our dedicated support team.</p>
          </div>
          <div class="content-card">
            <h3>API Access</h3>
            <p>Full API access with higher rate limits and dedicated infrastructure.</p>
          </div>
        </div>
      </div>
    </template>

    <!-- Paywall -->
    <template v-else>
      <div class="paywall">
        <div class="paywall-icon">&#128274;</div>
        <h2>Premium Content</h2>
        <p>This content requires an active Mainlayer entitlement.</p>

        <ul class="benefit-list">
          <li>&#10003; Access all premium features</li>
          <li>&#10003; Advanced analytics dashboard</li>
          <li>&#10003; Priority customer support</li>
          <li>&#10003; Full API access</li>
        </ul>

        <!-- Payment result feedback -->
        <div v-if="payResult && !payResult.success" class="payment-notice payment-notice--warn">
          Payment initiated but not confirmed yet. Payment ID: {{ payResult.paymentId }}
        </div>
        <div v-if="payError" class="payment-notice payment-notice--error">
          {{ payError }}
        </div>

        <button
          class="btn btn--primary btn--large"
          :disabled="paying"
          @click="handlePay"
        >
          <span v-if="paying" class="spinner spinner--sm"></span>
          {{ paying ? 'Processing payment...' : 'Unlock Premium Access' }}
        </button>

        <p class="paywall-note">
          Powered by <a href="https://mainlayer.xyz" target="_blank" rel="noopener">Mainlayer</a>.
          Secure payment processing.
        </p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.premium-page { max-width: 700px; margin: 0 auto; }

.page-header { margin-bottom: 2rem; }

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: #6b7280;
  text-decoration: none;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.back-link:hover { color: #374151; }

.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.page-subtitle { color: #6b7280; font-size: 0.95rem; }
.page-subtitle code {
  background: #f3f4f6;
  padding: 0.15em 0.4em;
  border-radius: 4px;
  font-size: 0.85em;
}

.state-card {
  display: flex;
  align-items: flex-start;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
}

.state-card--loading { background: #f0f9ff; border: 1px solid #bae6fd; color: #0369a1; }
.state-card--error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
.state-card--success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; }

.state-card strong { display: block; font-weight: 600; margin-bottom: 0.25rem; }
.state-card p { font-size: 0.875rem; margin-bottom: 0.75rem; }

.state-icon { font-size: 1.5rem; flex-shrink: 0; line-height: 1; }

.spinner {
  display: inline-block;
  width: 22px;
  height: 22px;
  border: 2.5px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

.spinner--sm { width: 16px; height: 16px; border-width: 2px; }

@keyframes spin { to { transform: rotate(360deg); } }

/* Premium content */
.premium-content h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; }
.premium-content > p { color: #6b7280; margin-bottom: 1.5rem; }
.premium-content code { background: #f3f4f6; padding: 0.15em 0.4em; border-radius: 4px; font-size: 0.85em; }

.content-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.content-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1.25rem;
}

.content-card h3 { font-size: 0.95rem; font-weight: 600; margin-bottom: 0.5rem; color: #111827; }
.content-card p { font-size: 0.85rem; color: #6b7280; }

/* Paywall */
.paywall {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 4px 24px rgba(0,0,0,0.06);
}

.paywall-icon { font-size: 3rem; margin-bottom: 1rem; }
.paywall h2 { font-size: 1.75rem; font-weight: 800; margin-bottom: 0.75rem; }
.paywall > p { color: #6b7280; margin-bottom: 1.5rem; }

.benefit-list {
  list-style: none;
  text-align: left;
  display: inline-flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 2rem;
  color: #374151;
  font-size: 0.9rem;
}

.benefit-list li { display: flex; align-items: center; gap: 0.5rem; }

.payment-notice {
  margin-bottom: 1.25rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
}

.payment-notice--warn { background: #fffbeb; border: 1px solid #fcd34d; color: #92400e; }
.payment-notice--error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.625rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  text-decoration: none;
}

.btn--primary { background: #6366f1; color: #fff; }
.btn--primary:hover:not(:disabled) { background: #4f46e5; }
.btn--primary:disabled { opacity: 0.65; cursor: not-allowed; }
.btn--large { padding: 0.875rem 2.5rem; font-size: 1.05rem; border-radius: 10px; }
.btn--outline { background: transparent; border: 1px solid currentColor; padding: 0.375rem 0.875rem; font-size: 0.85rem; }
.btn--outline:hover { background: rgba(0,0,0,0.04); }

.paywall-note {
  margin-top: 1.25rem;
  font-size: 0.8rem;
  color: #9ca3af;
}

.paywall-note a { color: #6366f1; text-decoration: none; }
.paywall-note a:hover { text-decoration: underline; }
</style>
