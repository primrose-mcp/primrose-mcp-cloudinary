/**
 * Admin Tools
 *
 * MCP tools for Cloudinary account administration - usage, config, access mode, etc.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse, formatUsageAsMarkdown } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');
const resourceTypeSchema = z.enum(['image', 'video', 'raw']).default('image');
const deliveryTypeSchema = z.enum(['upload', 'private', 'authenticated']).default('upload');

/**
 * Register all admin-related tools
 */
export function registerAdminTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // Get Usage
  // ===========================================================================
  server.tool(
    'cloudinary_get_usage',
    `Get usage statistics for your Cloudinary account.

Returns information about:
- Plan type
- Transformations, storage, bandwidth usage
- Resource counts
- Media size limits

Args:
  - date: Optional date to get historical usage (format: YYYY-MM-DD or "last-7-days", "last-30-days", etc.)
  - format: Response format`,
    {
      date: z.string().optional().describe('Date for historical usage'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const usage = await client.getUsage(params.date);
        if (params.format === 'markdown') {
          return {
            content: [{ type: 'text', text: formatUsageAsMarkdown(usage) }],
          };
        }
        return formatResponse(usage, params.format, 'usage');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Config
  // ===========================================================================
  server.tool(
    'cloudinary_get_config',
    `Get your Cloudinary account configuration settings.

Returns account settings including folder mode, security settings, and more.

Args:
  - format: Response format`,
    {
      format: formatSchema,
    },
    async (params) => {
      try {
        const config = await client.config();
        return formatResponse(config, params.format, 'config');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resource Types
  // ===========================================================================
  server.tool(
    'cloudinary_list_resource_types',
    `List all resource types in your account (typically: image, video, raw).

Args:
  - format: Response format`,
    {
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourceTypes();
        return formatResponse(result, params.format, 'resource_types');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Access Mode by Prefix
  // ===========================================================================
  server.tool(
    'cloudinary_update_access_mode_by_prefix',
    `Update the access mode for all resources matching a prefix.

Args:
  - prefix: Public ID prefix to match (required)
  - accessMode: New access mode - public or authenticated (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      prefix: z.string().describe('Public ID prefix'),
      accessMode: z.enum(['public', 'authenticated']).describe('New access mode'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.updateResourcesAccessModeByPrefix(
          params.prefix,
          params.accessMode,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Access mode updated', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Access Mode by Tag
  // ===========================================================================
  server.tool(
    'cloudinary_update_access_mode_by_tag',
    `Update the access mode for all resources with a specific tag.

Args:
  - tag: Tag to match (required)
  - accessMode: New access mode - public or authenticated (required)
  - resourceType: Type of resource - default: image`,
    {
      tag: z.string().describe('Tag to match'),
      accessMode: z.enum(['public', 'authenticated']).describe('New access mode'),
      resourceType: resourceTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.updateResourcesAccessModeByTag(
          params.tag,
          params.accessMode,
          params.resourceType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Access mode updated', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Access Mode by IDs
  // ===========================================================================
  server.tool(
    'cloudinary_update_access_mode_by_ids',
    `Update the access mode for specific resources by their public IDs.

Args:
  - publicIds: Array of public IDs (required)
  - accessMode: New access mode - public or authenticated (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      publicIds: z.array(z.string()).min(1).describe('Public IDs'),
      accessMode: z.enum(['public', 'authenticated']).describe('New access mode'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.updateResourcesAccessModeByIds(
          params.publicIds,
          params.accessMode,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Access mode updated', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Analyze Resource
  // ===========================================================================
  server.tool(
    'cloudinary_analyze',
    `Run AI analysis on a resource.

Requires AI add-ons to be enabled.

Args:
  - inputType: Input type - uri (required)
  - uri: URI of the resource to analyze (required)
  - analysisType: Type of analysis to perform (required)
    - captioning: Generate captions
    - tagging: Auto-tag content
    - moderation: Content moderation
    - etc.`,
    {
      inputType: z.string().default('uri').describe('Input type'),
      uri: z.string().describe('Resource URI'),
      analysisType: z.string().describe('Analysis type'),
    },
    async (params) => {
      try {
        const result = await client.analyze(params.inputType, params.uri, params.analysisType);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Publish Resources
  // ===========================================================================
  server.tool(
    'cloudinary_publish_resources',
    `Publish resources (make them available via CDN).

Args:
  - publicIds: Array of public IDs to publish (required)
  - resourceType: Type of resource - default: image`,
    {
      publicIds: z.array(z.string()).min(1).describe('Public IDs'),
      resourceType: resourceTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.publishResources(params.publicIds, params.resourceType);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Resources published', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
