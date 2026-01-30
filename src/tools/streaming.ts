/**
 * Streaming Profile Tools
 *
 * MCP tools for Cloudinary streaming profile management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');

/**
 * Register all streaming profile-related tools
 */
export function registerStreamingTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // List Streaming Profiles
  // ===========================================================================
  server.tool(
    'cloudinary_list_streaming_profiles',
    `List all streaming profiles in your Cloudinary account.

Streaming profiles define video encoding settings for adaptive bitrate streaming (HLS/DASH).

Args:
  - format: Response format`,
    {
      format: formatSchema,
    },
    async (params) => {
      try {
        const profiles = await client.listStreamingProfiles();
        return formatResponse({ items: profiles, count: profiles.length, hasMore: false }, params.format, 'profiles');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Streaming Profile
  // ===========================================================================
  server.tool(
    'cloudinary_get_streaming_profile',
    `Get details of a specific streaming profile.

Args:
  - name: Profile name (required)
  - format: Response format`,
    {
      name: z.string().describe('Profile name'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const profile = await client.getStreamingProfile(params.name);
        return formatResponse(profile, params.format, 'profile');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Streaming Profile
  // ===========================================================================
  server.tool(
    'cloudinary_create_streaming_profile',
    `Create a new streaming profile.

Args:
  - name: Profile name (required)
  - displayName: Display name for the profile
  - representations: Array of representation objects with transformation settings (required)

Example representations:
  [
    { "transformation": { "width": 1920, "height": 1080, "bit_rate": "5000k" } },
    { "transformation": { "width": 1280, "height": 720, "bit_rate": "2500k" } },
    { "transformation": { "width": 854, "height": 480, "bit_rate": "1000k" } }
  ]`,
    {
      name: z.string().describe('Profile name'),
      displayName: z.string().optional().describe('Display name'),
      representations: z.array(z.object({
        transformation: z.record(z.string(), z.unknown()),
      })).min(1).describe('Representation settings'),
    },
    async (params) => {
      try {
        const profile = await client.createStreamingProfile({
          name: params.name,
          displayName: params.displayName,
          representations: params.representations,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Streaming profile created', profile }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Streaming Profile
  // ===========================================================================
  server.tool(
    'cloudinary_update_streaming_profile',
    `Update an existing streaming profile.

Args:
  - name: Profile name (required)
  - displayName: New display name
  - representations: New representation settings`,
    {
      name: z.string().describe('Profile name'),
      displayName: z.string().optional(),
      representations: z.array(z.object({
        transformation: z.record(z.string(), z.unknown()),
      })).optional(),
    },
    async (params) => {
      try {
        const { name, ...updates } = params;
        const profile = await client.updateStreamingProfile(name, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Streaming profile updated', profile }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Streaming Profile
  // ===========================================================================
  server.tool(
    'cloudinary_delete_streaming_profile',
    `Delete a streaming profile.

Args:
  - name: Profile name to delete (required)

Note: Predefined profiles cannot be deleted.`,
    {
      name: z.string().describe('Profile name'),
    },
    async (params) => {
      try {
        const result = await client.deleteStreamingProfile(params.name);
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
