/**
 * Cloudinary MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It provides comprehensive access to the Cloudinary Admin API.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (cloud name, API key, API secret) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Cloudinary-Cloud-Name: Your Cloudinary cloud name
 * - X-Cloudinary-API-Key: Your Cloudinary API key
 * - X-Cloudinary-API-Secret: Your Cloudinary API secret
 *
 * Optional Headers:
 * - X-Cloudinary-Base-URL: Override the default API base URL (for EU/AP regions)
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createCloudinaryClient } from './client.js';
import {
  registerAdminTools,
  registerFolderTools,
  registerMetadataTools,
  registerPresetTools,
  registerResourceTools,
  registerSearchTools,
  registerStreamingTools,
  registerTransformationTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-cloudinary';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 * The stateful McpAgent is better suited for single-tenant deployments.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class CloudinaryMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Cloudinary-* headers instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createCloudinaryClient(credentials);

  // Register all tool categories
  registerResourceTools(server, client);
  registerSearchTools(server, client);
  registerFolderTools(server, client);
  registerTransformationTools(server, client);
  registerPresetTools(server, client);
  registerStreamingTools(server, client);
  registerMetadataTools(server, client);
  registerAdminTools(server, client);

  // Test connection tool
  server.tool(
    'cloudinary_test_connection',
    'Test the connection to Cloudinary API and verify credentials.',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Ping tool (simple health check)
  server.tool(
    'cloudinary_ping',
    'Ping the Cloudinary API to verify connectivity.',
    {},
    async () => {
      try {
        const result = await client.ping();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Ping failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: [
              'X-Cloudinary-Cloud-Name',
              'X-Cloudinary-API-Key',
              'X-Cloudinary-API-Secret',
            ],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response with API documentation
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Cloudinary MCP Server - Comprehensive Admin API access',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass Cloudinary credentials via request headers',
          required_headers: {
            'X-Cloudinary-Cloud-Name': 'Your Cloudinary cloud name',
            'X-Cloudinary-API-Key': 'Your Cloudinary API key',
            'X-Cloudinary-API-Secret': 'Your Cloudinary API secret',
          },
          optional_headers: {
            'X-Cloudinary-Base-URL':
              'Override API base URL (for EU: https://api-eu.cloudinary.com/v1_1)',
          },
        },
        capabilities: {
          resources: 'List, get, update, delete, search, restore resources',
          folders: 'List, create, rename, delete folders',
          transformations: 'List, create, update, delete named transformations',
          upload_presets: 'List, create, update, delete upload presets',
          upload_mappings: 'List, create, update, delete auto-upload mappings',
          streaming_profiles: 'List, create, update, delete streaming profiles',
          metadata_fields: 'List, create, update, delete structured metadata fields',
          metadata_rules: 'List, create, update, delete metadata rules',
          admin: 'Get usage, config, update access modes, analyze content',
        },
        tools_count: 69,
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
