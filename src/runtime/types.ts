/**
 * Shared type definitions for the Mainlayer Nuxt module.
 */

export interface PaymentResult {
  success: boolean
  paymentId: string
  resourceId: string
  amount?: number
  currency?: string
  message?: string
  redirectUrl?: string
}

export interface AccessResult {
  hasAccess: boolean
  resourceId: string
  expiresAt?: string
  message?: string
}

export interface Resource {
  id: string
  name: string
  description?: string
  price?: number
  currency?: string
  type?: string
  metadata?: Record<string, unknown>
}

export interface DiscoverResult {
  resources: Resource[]
  total: number
}

export interface MainlayerClient {
  pay(resourceId: string): Promise<PaymentResult>
  checkAccess(resourceId: string): Promise<AccessResult>
  discover(): Promise<DiscoverResult>
  baseUrl: string
}
