/**
 * Resource Tools
 *
 * MCP tools for Cloudinary resource (asset) management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const resourceTypeSchema = z.enum(['image', 'video', 'raw']).default('image');
const deliveryTypeSchema = z.enum(['upload', 'private', 'authenticated', 'fetch', 'facebook', 'twitter', 'gravatar', 'youtube', 'vimeo', 'sprite', 'multi', 'text', 'asset']).default('upload');
const formatSchema = z.enum(['json', 'markdown']).default('json');

/**
 * Register all resource-related tools
 */
export function registerResourceTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // List Resources
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources',
    `List resources (assets) from Cloudinary with pagination.

Returns a paginated list of resources. Use the cursor from the response to fetch the next page.

Args:
  - resourceType: Type of resource (image, video, raw) - default: image
  - deliveryType: Delivery type (upload, private, authenticated, etc.) - default: upload
  - prefix: Filter by public ID prefix
  - maxResults: Number of resources to return (1-500, default: 20)
  - nextCursor: Pagination cursor from previous response
  - tags: Include tags in response
  - context: Include context metadata in response
  - moderations: Include moderation status
  - metadata: Include structured metadata
  - format: Response format ('json' or 'markdown')`,
    {
      resourceType: resourceTypeSchema.describe('Type of resource'),
      deliveryType: deliveryTypeSchema.describe('Delivery type'),
      prefix: z.string().optional().describe('Filter by public ID prefix'),
      maxResults: z.number().int().min(1).max(500).default(20).describe('Number of resources to return'),
      nextCursor: z.string().optional().describe('Pagination cursor'),
      tags: z.boolean().optional().describe('Include tags'),
      context: z.boolean().optional().describe('Include context metadata'),
      moderations: z.boolean().optional().describe('Include moderation status'),
      metadata: z.boolean().optional().describe('Include structured metadata'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResources({
          resourceType: params.resourceType,
          deliveryType: params.deliveryType,
          prefix: params.prefix,
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
          tags: params.tags,
          context: params.context,
          moderations: params.moderations,
          metadata: params.metadata,
        });
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resources by Tag
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources_by_tag',
    `List resources that have a specific tag.

Args:
  - tag: The tag to filter by (required)
  - resourceType: Type of resource (image, video, raw) - default: image
  - maxResults: Number of resources to return
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      tag: z.string().describe('Tag to filter by'),
      resourceType: resourceTypeSchema,
      maxResults: z.number().int().min(1).max(500).default(20),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourcesByTag(
          params.tag,
          params.resourceType,
          { maxResults: params.maxResults, nextCursor: params.nextCursor }
        );
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resources by Context
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources_by_context',
    `List resources that have a specific context key/value.

Args:
  - key: Context key to filter by (required)
  - value: Context value to filter by (optional)
  - resourceType: Type of resource - default: image
  - maxResults: Number of resources to return
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      key: z.string().describe('Context key'),
      value: z.string().optional().describe('Context value'),
      resourceType: resourceTypeSchema,
      maxResults: z.number().int().min(1).max(500).default(20),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourcesByContext(
          params.key,
          params.value,
          params.resourceType,
          { maxResults: params.maxResults, nextCursor: params.nextCursor }
        );
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resources by Asset Folder
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources_by_folder',
    `List resources in a specific asset folder.

Args:
  - folder: Asset folder path (required)
  - maxResults: Number of resources to return
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      folder: z.string().describe('Asset folder path'),
      maxResults: z.number().int().min(1).max(500).default(20),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourcesByAssetFolder(
          params.folder,
          { maxResults: params.maxResults, nextCursor: params.nextCursor }
        );
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Resource
  // ===========================================================================
  server.tool(
    'cloudinary_get_resource',
    `Get detailed information about a specific resource by public ID.

Args:
  - publicId: The public ID of the resource (required)
  - resourceType: Type of resource (image, video, raw) - default: image
  - deliveryType: Delivery type - default: upload
  - format: Response format`,
    {
      publicId: z.string().describe('Public ID of the resource'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
      format: formatSchema,
    },
    async (params) => {
      try {
        const resource = await client.getResource(
          params.publicId,
          params.resourceType,
          params.deliveryType
        );
        return formatResponse(resource, params.format, 'resource');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Resource by Asset ID
  // ===========================================================================
  server.tool(
    'cloudinary_get_resource_by_asset_id',
    `Get detailed information about a specific resource by its immutable asset ID.

Args:
  - assetId: The asset ID of the resource (required)
  - format: Response format`,
    {
      assetId: z.string().describe('Asset ID of the resource'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const resource = await client.getResourceByAssetId(params.assetId);
        return formatResponse(resource, params.format, 'resource');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Resource
  // ===========================================================================
  server.tool(
    'cloudinary_update_resource',
    `Update a resource's metadata, tags, context, or other attributes.

Args:
  - publicId: The public ID of the resource (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload
  - tags: Array of tags to set
  - context: Context metadata object
  - metadata: Structured metadata object
  - moderationStatus: Set moderation status (pending, approved, rejected)
  - assetFolder: Move to a different asset folder
  - displayName: Set display name`,
    {
      publicId: z.string().describe('Public ID'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
      tags: z.array(z.string()).optional().describe('Tags to set'),
      context: z.record(z.string(), z.string()).optional().describe('Context metadata'),
      metadata: z.record(z.string(), z.unknown()).optional().describe('Structured metadata'),
      moderationStatus: z.enum(['pending', 'approved', 'rejected']).optional(),
      assetFolder: z.string().optional().describe('Asset folder path'),
      displayName: z.string().optional().describe('Display name'),
    },
    async (params) => {
      try {
        const { publicId, resourceType, deliveryType, ...updates } = params;
        const resource = await client.updateResource(
          publicId,
          updates,
          resourceType,
          deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Resource updated', resource }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Resources
  // ===========================================================================
  server.tool(
    'cloudinary_delete_resources',
    `Delete one or more resources by their public IDs.

Args:
  - publicIds: Array of public IDs to delete (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      publicIds: z.array(z.string()).min(1).describe('Public IDs to delete'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.deleteResources(
          params.publicIds,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Resources deleted', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Resources by Prefix
  // ===========================================================================
  server.tool(
    'cloudinary_delete_resources_by_prefix',
    `Delete all resources with a specific public ID prefix.

WARNING: This can delete many resources at once.

Args:
  - prefix: Public ID prefix to match (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      prefix: z.string().describe('Public ID prefix'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.deleteResourcesByPrefix(
          params.prefix,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Resources deleted', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Resources by Tag
  // ===========================================================================
  server.tool(
    'cloudinary_delete_resources_by_tag',
    `Delete all resources with a specific tag.

WARNING: This can delete many resources at once.

Args:
  - tag: Tag to match (required)
  - resourceType: Type of resource - default: image`,
    {
      tag: z.string().describe('Tag to match'),
      resourceType: resourceTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.deleteResourcesByTag(params.tag, params.resourceType);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Resources deleted', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore Resources
  // ===========================================================================
  server.tool(
    'cloudinary_restore_resources',
    `Restore backed-up resources that were deleted.

Args:
  - publicIds: Array of public IDs to restore (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      publicIds: z.array(z.string()).min(1).describe('Public IDs to restore'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const resources = await client.restoreResources(
          params.publicIds,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Resources restored', resources }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resources by Moderation
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources_by_moderation',
    `List resources by their moderation status.

Args:
  - kind: Moderation kind (e.g., 'aws_rek', 'manual', 'webpurify') (required)
  - status: Moderation status - pending, approved, or rejected (required)
  - resourceType: Type of resource - default: image
  - maxResults: Number of resources to return
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      kind: z.string().describe('Moderation kind'),
      status: z.enum(['pending', 'approved', 'rejected']).describe('Moderation status'),
      resourceType: resourceTypeSchema,
      maxResults: z.number().int().min(1).max(500).default(20),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourcesByModeration(
          params.kind,
          params.status,
          params.resourceType,
          { maxResults: params.maxResults, nextCursor: params.nextCursor }
        );
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resources by IDs
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources_by_ids',
    `Get multiple resources by their public IDs in a single request.

Args:
  - publicIds: Array of public IDs to retrieve (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload
  - format: Response format`,
    {
      publicIds: z.array(z.string()).min(1).describe('Public IDs to retrieve'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourcesByIds(
          params.publicIds,
          params.resourceType,
          params.deliveryType
        );
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Resources by Asset IDs
  // ===========================================================================
  server.tool(
    'cloudinary_list_resources_by_asset_ids',
    `Get multiple resources by their immutable asset IDs in a single request.

Args:
  - assetIds: Array of asset IDs to retrieve (required)
  - format: Response format`,
    {
      assetIds: z.array(z.string()).min(1).describe('Asset IDs to retrieve'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listResourcesByAssetIds(params.assetIds);
        return formatResponse(result, params.format, 'resources');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Related Assets
  // ===========================================================================
  server.tool(
    'cloudinary_add_related_assets',
    `Add related assets to a resource.

Args:
  - publicId: The public ID of the primary resource (required)
  - assetsToRelate: Array of asset IDs to relate (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      publicId: z.string().describe('Public ID of primary resource'),
      assetsToRelate: z.array(z.string()).min(1).describe('Asset IDs to relate'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.addRelatedAssets(
          params.publicId,
          params.assetsToRelate,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Related assets added', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Related Assets
  // ===========================================================================
  server.tool(
    'cloudinary_delete_related_assets',
    `Remove related assets from a resource.

Args:
  - publicId: The public ID of the primary resource (required)
  - assetsToUnrelate: Array of asset IDs to unrelate (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      publicId: z.string().describe('Public ID of primary resource'),
      assetsToUnrelate: z.array(z.string()).min(1).describe('Asset IDs to unrelate'),
      resourceType: resourceTypeSchema,
      deliveryType: deliveryTypeSchema,
    },
    async (params) => {
      try {
        const result = await client.deleteRelatedAssets(
          params.publicId,
          params.assetsToUnrelate,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Related assets removed', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
