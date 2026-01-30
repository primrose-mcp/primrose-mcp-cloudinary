/**
 * Search Tools
 *
 * MCP tools for Cloudinary search operations.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');
const resourceTypeSchema = z.enum(['image', 'video', 'raw']).default('image');

/**
 * Register all search-related tools
 */
export function registerSearchTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // Search Resources
  // ===========================================================================
  server.tool(
    'cloudinary_search',
    `Search for resources using Cloudinary's powerful search API with Lucene-like query syntax.

Examples of search expressions:
  - "folder:products" - resources in products folder
  - "tags:sale AND format:jpg" - JPG images with 'sale' tag
  - "uploaded_at>[2024-01-01]" - uploaded after Jan 1, 2024
  - "width>1000 AND height>1000" - large images
  - "resource_type:video AND duration>60" - videos longer than 60 seconds
  - "context.category:electronics" - resources with specific context
  - "faces>0" - images with detected faces

Args:
  - expression: Search expression in Lucene-like syntax (required)
  - maxResults: Number of results to return (1-500, default: 20)
  - nextCursor: Pagination cursor from previous response
  - sortBy: Array of sort fields with direction (e.g., [{"field": "created_at", "direction": "desc"}])
  - aggregate: Fields to aggregate (e.g., ["format", "resource_type"])
  - withField: Additional fields to include (e.g., ["tags", "context"])
  - format: Response format ('json' or 'markdown')`,
    {
      expression: z.string().describe('Search expression'),
      maxResults: z.number().int().min(1).max(500).default(20).describe('Number of results'),
      nextCursor: z.string().optional().describe('Pagination cursor'),
      sortBy: z.array(z.object({
        field: z.string(),
        direction: z.enum(['asc', 'desc']),
      })).optional().describe('Sort fields'),
      aggregate: z.array(z.string()).optional().describe('Fields to aggregate'),
      withField: z.array(z.string()).optional().describe('Additional fields to include'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.search({
          expression: params.expression,
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
          sortBy: params.sortBy,
          aggregate: params.aggregate,
          withField: params.withField,
        });
        return formatResponse(result, params.format, 'search_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Visual Search
  // ===========================================================================
  server.tool(
    'cloudinary_visual_search',
    `Search for visually similar resources using image URL, asset ID, or text description.

Requires Visual Search add-on to be enabled.

Args:
  - imageUrl: URL of image to search for similar images
  - imageAssetId: Asset ID of image to search for similar images
  - text: Text description to search for matching images
  - format: Response format

Note: Provide exactly one of imageUrl, imageAssetId, or text.`,
    {
      imageUrl: z.string().url().optional().describe('Image URL'),
      imageAssetId: z.string().optional().describe('Image asset ID'),
      text: z.string().optional().describe('Text description'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.visualSearch(
          params.imageUrl,
          params.imageAssetId,
          params.text
        );
        return formatResponse(result, params.format, 'visual_search_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Tags
  // ===========================================================================
  server.tool(
    'cloudinary_list_tags',
    `List all tags used in your Cloudinary account.

Args:
  - resourceType: Type of resource (image, video, raw) - default: image
  - prefix: Filter tags by prefix
  - maxResults: Number of tags to return
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      resourceType: resourceTypeSchema,
      prefix: z.string().optional().describe('Tag prefix filter'),
      maxResults: z.number().int().min(1).max(500).default(100),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listTags(
          params.resourceType,
          params.prefix,
          { maxResults: params.maxResults, nextCursor: params.nextCursor }
        );
        return formatResponse(result.tags, params.format, 'tags');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
