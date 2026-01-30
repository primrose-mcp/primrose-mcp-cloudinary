/**
 * Environment Bindings
 *
 * Type definitions for Cloudflare Worker environment variables and bindings.
 *
 * MULTI-TENANT ARCHITECTURE:
 * This server supports multiple tenants. Tenant-specific credentials (API keys,
 * secrets, etc.) are passed via request headers, NOT stored in wrangler
 * secrets. This allows a single server instance to serve multiple customers.
 *
 * Request Headers:
 * - X-Cloudinary-Cloud-Name: Cloudinary cloud name (required)
 * - X-Cloudinary-API-Key: Cloudinary API key (required)
 * - X-Cloudinary-API-Secret: Cloudinary API secret (required)
 * - X-Cloudinary-Base-URL: (Optional) Override the default API base URL
 */

// =============================================================================
// Tenant Credentials (parsed from request headers)
// =============================================================================

export interface TenantCredentials {
  /** Cloudinary cloud name (from X-Cloudinary-Cloud-Name header) */
  cloudName?: string;

  /** Cloudinary API key (from X-Cloudinary-API-Key header) */
  apiKey?: string;

  /** Cloudinary API secret (from X-Cloudinary-API-Secret header) */
  apiSecret?: string;

  /** Override API base URL (from X-Cloudinary-Base-URL header) - for EU/AP regions */
  baseUrl?: string;
}

/**
 * Parse tenant credentials from request headers
 */
export function parseTenantCredentials(request: Request): TenantCredentials {
  const headers = request.headers;

  return {
    cloudName: headers.get('X-Cloudinary-Cloud-Name') || undefined,
    apiKey: headers.get('X-Cloudinary-API-Key') || undefined,
    apiSecret: headers.get('X-Cloudinary-API-Secret') || undefined,
    baseUrl: headers.get('X-Cloudinary-Base-URL') || undefined,
  };
}

/**
 * Validate that required credentials are present
 */
export function validateCredentials(credentials: TenantCredentials): void {
  if (!credentials.cloudName) {
    throw new Error('Missing X-Cloudinary-Cloud-Name header.');
  }
  if (!credentials.apiKey) {
    throw new Error('Missing X-Cloudinary-API-Key header.');
  }
  if (!credentials.apiSecret) {
    throw new Error('Missing X-Cloudinary-API-Secret header.');
  }
}

// =============================================================================
// Environment Configuration (from wrangler.jsonc vars and bindings)
// =============================================================================

export interface Env {
  // ===========================================================================
  // Environment Variables (from wrangler.jsonc vars)
  // ===========================================================================

  /** Maximum character limit for responses */
  CHARACTER_LIMIT: string;

  /** Default page size for list operations */
  DEFAULT_PAGE_SIZE: string;

  /** Maximum page size allowed */
  MAX_PAGE_SIZE: string;

  // ===========================================================================
  // Bindings
  // ===========================================================================

  /** KV namespace for caching (optional) */
  CACHE_KV?: KVNamespace;

  /** Durable Object namespace for MCP sessions */
  MCP_SESSIONS?: DurableObjectNamespace;

  /** Cloudflare AI binding (optional) */
  AI?: Ai;
}

// ===========================================================================
// Helper Functions
// ===========================================================================

/**
 * Get a numeric environment value with a default
 */
export function getEnvNumber(env: Env, key: keyof Env, defaultValue: number): number {
  const value = env[key];
  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Get the character limit from environment
 */
export function getCharacterLimit(env: Env): number {
  return getEnvNumber(env, 'CHARACTER_LIMIT', 50000);
}

/**
 * Get the default page size from environment
 */
export function getDefaultPageSize(env: Env): number {
  return getEnvNumber(env, 'DEFAULT_PAGE_SIZE', 20);
}

/**
 * Get the maximum page size from environment
 */
export function getMaxPageSize(env: Env): number {
  return getEnvNumber(env, 'MAX_PAGE_SIZE', 500);
}
