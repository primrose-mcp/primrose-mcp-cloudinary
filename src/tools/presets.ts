/**
 * Upload Preset Tools
 *
 * MCP tools for Cloudinary upload preset management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');

/**
 * Register all upload preset-related tools
 */
export function registerPresetTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // List Upload Presets
  // ===========================================================================
  server.tool(
    'cloudinary_list_upload_presets',
    `List all upload presets in your Cloudinary account.

Upload presets define default upload options that can be applied to uploads.

Args:
  - maxResults: Number of presets to return (default: 100)
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      maxResults: z.number().int().min(1).max(500).default(100),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listUploadPresets({
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
        });
        return formatResponse(result, params.format, 'presets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Upload Preset
  // ===========================================================================
  server.tool(
    'cloudinary_get_upload_preset',
    `Get details of a specific upload preset.

Args:
  - name: Preset name (required)
  - format: Response format`,
    {
      name: z.string().describe('Preset name'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const preset = await client.getUploadPreset(params.name);
        return formatResponse(preset, params.format, 'preset');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Upload Preset
  // ===========================================================================
  server.tool(
    'cloudinary_create_upload_preset',
    `Create a new upload preset.

Args:
  - name: Preset name (required)
  - unsigned: Allow unsigned uploads (default: false)
  - folder: Default folder for uploads
  - tags: Default tags (comma-separated)
  - transformation: Default transformation to apply
  - format: Default output format
  - accessMode: Access mode (public or authenticated)
  - overwrite: Allow overwriting existing resources
  - useFilename: Use original filename as public ID
  - uniqueFilename: Append random characters to filename`,
    {
      name: z.string().describe('Preset name'),
      unsigned: z.boolean().optional().describe('Allow unsigned uploads'),
      folder: z.string().optional().describe('Default folder'),
      tags: z.string().optional().describe('Default tags (comma-separated)'),
      transformation: z.string().optional().describe('Default transformation'),
      format: z.string().optional().describe('Default output format'),
      accessMode: z.enum(['public', 'authenticated']).optional(),
      overwrite: z.boolean().optional(),
      useFilename: z.boolean().optional(),
      uniqueFilename: z.boolean().optional(),
    },
    async (params) => {
      try {
        const preset = await client.createUploadPreset({
          name: params.name,
          unsigned: params.unsigned,
          folder: params.folder,
          tags: params.tags,
          transformation: params.transformation,
          format: params.format,
          accessMode: params.accessMode,
          overwrite: params.overwrite,
          useFilename: params.useFilename,
          uniqueFilename: params.uniqueFilename,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Upload preset created', preset }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Upload Preset
  // ===========================================================================
  server.tool(
    'cloudinary_update_upload_preset',
    `Update an existing upload preset.

Args:
  - name: Preset name (required)
  - unsigned: Allow unsigned uploads
  - folder: Default folder for uploads
  - tags: Default tags (comma-separated)
  - transformation: Default transformation to apply
  - format: Default output format
  - accessMode: Access mode (public or authenticated)
  - overwrite: Allow overwriting existing resources
  - useFilename: Use original filename as public ID
  - uniqueFilename: Append random characters to filename`,
    {
      name: z.string().describe('Preset name'),
      unsigned: z.boolean().optional(),
      folder: z.string().optional(),
      tags: z.string().optional(),
      transformation: z.string().optional(),
      format: z.string().optional(),
      accessMode: z.enum(['public', 'authenticated']).optional(),
      overwrite: z.boolean().optional(),
      useFilename: z.boolean().optional(),
      uniqueFilename: z.boolean().optional(),
    },
    async (params) => {
      try {
        const { name, ...updates } = params;
        const preset = await client.updateUploadPreset(name, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Upload preset updated', preset }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Upload Preset
  // ===========================================================================
  server.tool(
    'cloudinary_delete_upload_preset',
    `Delete an upload preset.

Args:
  - name: Preset name to delete (required)`,
    {
      name: z.string().describe('Preset name to delete'),
    },
    async (params) => {
      try {
        const result = await client.deleteUploadPreset(params.name);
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
  // List Upload Mappings
  // ===========================================================================
  server.tool(
    'cloudinary_list_upload_mappings',
    `List all upload mappings.

Upload mappings define auto-upload rules that map folder paths to remote URLs.

Args:
  - maxResults: Number of mappings to return (default: 100)
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      maxResults: z.number().int().min(1).max(500).default(100),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listUploadMappings({
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
        });
        return formatResponse(result, params.format, 'mappings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Upload Mapping
  // ===========================================================================
  server.tool(
    'cloudinary_get_upload_mapping',
    `Get details of a specific upload mapping.

Args:
  - folder: Folder name (required)
  - format: Response format`,
    {
      folder: z.string().describe('Folder name'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const mapping = await client.getUploadMapping(params.folder);
        return formatResponse(mapping, params.format, 'mapping');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Upload Mapping
  // ===========================================================================
  server.tool(
    'cloudinary_create_upload_mapping',
    `Create a new upload mapping for auto-upload.

Args:
  - folder: Folder name for the mapping (required)
  - template: URL template for auto-upload (required)

Example:
  folder: "external_images"
  template: "https://example.com/images/"`,
    {
      folder: z.string().describe('Folder name'),
      template: z.string().url().describe('URL template'),
    },
    async (params) => {
      try {
        const mapping = await client.createUploadMapping(params.folder, params.template);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Upload mapping created', mapping }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Upload Mapping
  // ===========================================================================
  server.tool(
    'cloudinary_update_upload_mapping',
    `Update an existing upload mapping.

Args:
  - folder: Folder name (required)
  - template: New URL template (required)`,
    {
      folder: z.string().describe('Folder name'),
      template: z.string().url().describe('New URL template'),
    },
    async (params) => {
      try {
        const mapping = await client.updateUploadMapping(params.folder, params.template);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Upload mapping updated', mapping }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Upload Mapping
  // ===========================================================================
  server.tool(
    'cloudinary_delete_upload_mapping',
    `Delete an upload mapping.

Args:
  - folder: Folder name to delete (required)`,
    {
      folder: z.string().describe('Folder name'),
    },
    async (params) => {
      try {
        const result = await client.deleteUploadMapping(params.folder);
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
}
