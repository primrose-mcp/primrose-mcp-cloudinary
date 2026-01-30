/**
 * Transformation Tools
 *
 * MCP tools for Cloudinary transformation management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');

/**
 * Register all transformation-related tools
 */
export function registerTransformationTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // List Transformations
  // ===========================================================================
  server.tool(
    'cloudinary_list_transformations',
    `List all transformations in your Cloudinary account.

Args:
  - named: Filter to only named transformations (default: false)
  - maxResults: Number of transformations to return (default: 100)
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      named: z.boolean().optional().describe('Filter to named transformations only'),
      maxResults: z.number().int().min(1).max(500).default(100),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listTransformations({
          named: params.named,
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
        });
        return formatResponse(result, params.format, 'transformations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Transformation
  // ===========================================================================
  server.tool(
    'cloudinary_get_transformation',
    `Get details of a specific transformation.

Args:
  - name: Transformation name or string (required)
  - format: Response format`,
    {
      name: z.string().describe('Transformation name or string'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const transformation = await client.getTransformation(params.name);
        return formatResponse(transformation, params.format, 'transformation');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Named Transformation
  // ===========================================================================
  server.tool(
    'cloudinary_create_transformation',
    `Create a new named transformation.

Args:
  - name: Name for the transformation (required)
  - transformation: Transformation string (required)

Example:
  name: "thumbnail"
  transformation: "c_thumb,w_150,h_150,g_face"`,
    {
      name: z.string().describe('Transformation name'),
      transformation: z.string().describe('Transformation string'),
    },
    async (params) => {
      try {
        const transformation = await client.createTransformation(
          params.name,
          params.transformation
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Transformation created', transformation }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Transformation
  // ===========================================================================
  server.tool(
    'cloudinary_update_transformation',
    `Update an existing transformation.

Args:
  - name: Transformation name or string (required)
  - allowedForStrict: Whether to allow for strict transformations
  - unsafeUpdate: New transformation string (use with caution)`,
    {
      name: z.string().describe('Transformation name'),
      allowedForStrict: z.boolean().optional().describe('Allow for strict transformations'),
      unsafeUpdate: z.string().optional().describe('New transformation string'),
    },
    async (params) => {
      try {
        const transformation = await client.updateTransformation(params.name, {
          allowedForStrict: params.allowedForStrict,
          unsafeUpdate: params.unsafeUpdate,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Transformation updated', transformation }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Transformation
  // ===========================================================================
  server.tool(
    'cloudinary_delete_transformation',
    `Delete a transformation.

Args:
  - name: Transformation name or string to delete (required)

Note: Only transformations that are not in use can be deleted.`,
    {
      name: z.string().describe('Transformation name to delete'),
    },
    async (params) => {
      try {
        const result = await client.deleteTransformation(params.name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Derived Resources
  // ===========================================================================
  server.tool(
    'cloudinary_delete_derived_resources',
    `Delete derived (transformed) versions of resources by their IDs.

Args:
  - derivedResourceIds: Array of derived resource IDs to delete (required)`,
    {
      derivedResourceIds: z.array(z.string()).min(1).describe('Derived resource IDs'),
    },
    async (params) => {
      try {
        const result = await client.deleteDerivedResources(params.derivedResourceIds);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Derived resources deleted', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Derived by Transformation
  // ===========================================================================
  server.tool(
    'cloudinary_delete_derived_by_transformation',
    `Delete derived resources for specific transformations.

Args:
  - publicIds: Array of public IDs (required)
  - transformations: Array of transformation strings to delete (required)
  - resourceType: Type of resource - default: image
  - deliveryType: Delivery type - default: upload`,
    {
      publicIds: z.array(z.string()).min(1).describe('Public IDs'),
      transformations: z.array(z.string()).min(1).describe('Transformations to delete'),
      resourceType: z.enum(['image', 'video', 'raw']).default('image'),
      deliveryType: z.enum(['upload', 'private', 'authenticated']).default('upload'),
    },
    async (params) => {
      try {
        const result = await client.deleteDerivedByTransformation(
          params.publicIds,
          params.transformations,
          params.resourceType,
          params.deliveryType
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Derived resources deleted', result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
