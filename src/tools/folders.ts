/**
 * Folder Tools
 *
 * MCP tools for Cloudinary folder management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');

/**
 * Register all folder-related tools
 */
export function registerFolderTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // List Root Folders
  // ===========================================================================
  server.tool(
    'cloudinary_list_folders',
    `List root-level folders in your Cloudinary account.

Args:
  - maxResults: Number of folders to return (default: 100)
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      maxResults: z.number().int().min(1).max(500).default(100),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listRootFolders({
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
        });
        return formatResponse(result, params.format, 'folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Subfolders
  // ===========================================================================
  server.tool(
    'cloudinary_list_subfolders',
    `List subfolders within a specific folder path.

Args:
  - path: Parent folder path (required)
  - maxResults: Number of folders to return (default: 100)
  - nextCursor: Pagination cursor
  - format: Response format`,
    {
      path: z.string().describe('Parent folder path'),
      maxResults: z.number().int().min(1).max(500).default(100),
      nextCursor: z.string().optional(),
      format: formatSchema,
    },
    async (params) => {
      try {
        const result = await client.listSubfolders(params.path, {
          maxResults: params.maxResults,
          nextCursor: params.nextCursor,
        });
        return formatResponse(result, params.format, 'folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Folder
  // ===========================================================================
  server.tool(
    'cloudinary_create_folder',
    `Create a new folder at the specified path.

Args:
  - path: Full folder path to create (required)

Note: Parent folders are created automatically if they don't exist.`,
    {
      path: z.string().describe('Folder path to create'),
    },
    async (params) => {
      try {
        const folder = await client.createFolder(params.path);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder created', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Rename Folder
  // ===========================================================================
  server.tool(
    'cloudinary_rename_folder',
    `Rename/move a folder to a new path.

Args:
  - fromPath: Current folder path (required)
  - toPath: New folder path (required)

Note: This updates the folder path for all resources in the folder.`,
    {
      fromPath: z.string().describe('Current folder path'),
      toPath: z.string().describe('New folder path'),
    },
    async (params) => {
      try {
        const result = await client.renameFolder(params.fromPath, params.toPath);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder renamed', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Folder
  // ===========================================================================
  server.tool(
    'cloudinary_delete_folder',
    `Delete a folder.

Args:
  - path: Folder path to delete (required)

Note: The folder must be empty before it can be deleted.`,
    {
      path: z.string().describe('Folder path to delete'),
    },
    async (params) => {
      try {
        const result = await client.deleteFolder(params.path);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
