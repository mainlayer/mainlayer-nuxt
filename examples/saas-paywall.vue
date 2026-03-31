<template>
  <div class="saas-paywall">
    <div class="container">
      <header>
        <h1>Premium Analytics Dashboard</h1>
        <p>Advanced insights for your business</p>
      </header>

      <!-- Loading State -->
      <div v-if="loading" class="state state-loading">
        <div class="spinner" />
        <p>Checking your access...</p>
      </div>

      <!-- Access Granted -->
      <div v-else-if="hasAccess" class="state state-access">
        <div class="content premium-content">
          <div class="badge">✓ Premium Access Active</div>

          <section class="dashboard">
            <div class="metric-card">
              <h3>Total Revenue</h3>
              <p class="metric-value">$124,580</p>
              <p class="metric-change">↑ 12% from last month</p>
            </div>

            <div class="metric-card">
              <h3>Active Users</h3>
              <p class="metric-value">3,421</p>
              <p class="metric-change">↑ 5.4% growth</p>
            </div>

            <div class="metric-card">
              <h3>Conversion Rate</h3>
              <p class="metric-value">3.2%</p>
              <p class="metric-change">↑ 0.8% improvement</p>
            </div>

            <div class="metric-card">
              <h3>Avg Order Value</h3>
              <p class="metric-value">$89.50</p>
              <p class="metric-change">→ Stable</p>
            </div>
          </section>

          <section class="actions">
            <button @click="handleRefresh" class="btn btn-secondary">
              Refresh Data
            </button>

            <p class="access-info">
              Your access expires on <strong>{{ formatDate(expiryDate) }}</strong>
            </p>
          </section>
        </div>
      </div>

      <!-- Access Denied - Paywall -->
      <div v-else class="state state-paywall">
        <div class="paywall-content">
          <div class="feature-list">
            <h2>Unlock Premium Analytics</h2>
            <p class="subtitle">Get real-time insights and advanced reporting</p>

            <ul class="features">
              <li>
                <span class="icon">📊</span>
                <span>Real-time revenue tracking</span>
              </li>
              <li>
                <span class="icon">👥</span>
                <span>Advanced user analytics</span>
              </li>
              <li>
                <span class="icon">📈</span>
                <span>Predictive insights</span>
              </li>
              <li>
                <span class="icon">🔔</span>
                <span>Custom alerts & reports</span>
              </li>
              <li>
                <span class="icon">🔐</span>
                <span>Secure API access</span>
              </li>
              <li>
                <span class="icon">💾</span>
                <span>Data export & backup</span>
              </li>
            </ul>
          </div>

          <div class="pricing-section">
            <div class="price-card">
              <h3>Monthly Access</h3>
              <div class="price">
                <span class="currency">$</span>
                <span class="amount">9.99</span>
              </div>
              <p class="period">per month</p>

              <p v-if="error" class="error-message">
                <strong>Error:</strong> {{ error.message }}
              </p>

              <button
                @click="handlePayment"
                :disabled="loading"
                class="btn btn-primary btn-large"
              >
                <span v-if="!loading">Unlock Premium</span>
                <span v-else>Processing...</span>
              </button>

              <p class="payment-note">
                Secure payment powered by <strong>Mainlayer</strong>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Demo Info -->
      <footer class="demo-info">
        <p>
          This is a demo using <code>@mainlayer/nuxt</code>. The <code>useEntitlement()</code>
          composable automatically checks access and handles payment flows.
        </p>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Use the useEntitlement composable
// It automatically checks access on mount and provides reactive state
const resourceId = 'premium-analytics-123'
const { hasAccess, loading, error, pay, refresh } = useEntitlement(resourceId)

// Local state for additional features
const expiryDate = ref<string>('')

// Handle payment button click
const handlePayment = async () => {
  try {
    const result = await pay()
    if (result.success) {
      // Access automatically re-checked
      console.log('Payment successful! Access:', result)
    }
  } catch (err) {
    console.error('Payment failed:', err)
  }
}

// Handle refresh button click
const handleRefresh = async () => {
  try {
    await refresh()
    console.log('Access status refreshed')
  } catch (err) {
    console.error('Refresh failed:', err)
  }
}

// Format date for display
const formatDate = (dateString: string): string => {
  if (!dateString) return 'Unknown'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// On mount, try to get expiry info from access check
onMounted(() => {
  // In a real app, you'd fetch this from the access check response
  expiryDate.value = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
})
</script>

<style scoped>
.saas-paywall {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

header {
  text-align: center;
  color: white;
  margin-bottom: 3rem;
}

header h1 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
  font-weight: 700;
}

header p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
}

.state {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.state-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: white;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.state-access {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.badge {
  display: inline-block;
  background: #10b981;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 2rem;
}

.premium-content {
  color: #111;
}

.dashboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
  background: #f9fafb;
  padding: 1.5rem;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.metric-card h3 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #6b7280;
  font-weight: 600;
  text-transform: uppercase;
}

.metric-value {
  margin: 0.5rem 0;
  font-size: 1.8rem;
  font-weight: 700;
  color: #111;
}

.metric-change {
  margin: 0;
  font-size: 0.9rem;
  color: #10b981;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.access-info {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.state-paywall {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.paywall-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
}

@media (max-width: 768px) {
  .paywall-content {
    grid-template-columns: 1fr;
  }
}

.feature-list {
  padding: 3rem;
  background: white;
}

.feature-list h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.8rem;
  color: #111;
}

.subtitle {
  margin: 0 0 2rem 0;
  color: #6b7280;
  font-size: 1rem;
}

.features {
  list-style: none;
  padding: 0;
  margin: 0;
}

.features li {
  padding: 0.75rem 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #374151;
  font-size: 0.95rem;
}

.features .icon {
  font-size: 1.2rem;
}

.pricing-section {
  padding: 3rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.price-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  width: 100%;
  max-width: 300px;
}

.price-card h3 {
  margin: 0 0 1rem 0;
  color: #6b7280;
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
}

.price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0;
  margin: 1rem 0;
}

.currency {
  font-size: 1.2rem;
  color: #111;
}

.amount {
  font-size: 3rem;
  font-weight: 700;
  color: #667eea;
}

.period {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.error-message {
  background: #fee;
  color: #c00;
  padding: 1rem;
  border-radius: 6px;
  margin: 1rem 0;
  font-size: 0.9rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #5568d3;
  transform: translateY(-2px);
}

.btn-large {
  width: 100%;
  padding: 1rem;
  font-size: 1rem;
  margin: 1.5rem 0;
}

.btn-secondary {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-secondary:hover:not(:disabled) {
  background: #667eea;
  color: white;
}

.payment-note {
  margin: 1rem 0 0 0;
  color: #9ca3af;
  font-size: 0.8rem;
}

.demo-info {
  text-align: center;
  margin-top: 3rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: white;
  font-size: 0.9rem;
}

.demo-info code {
  background: rgba(0, 0, 0, 0.2);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: monospace;
}
</style>
