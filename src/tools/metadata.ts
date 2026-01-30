/**
 * Metadata Tools
 *
 * MCP tools for Cloudinary structured metadata field and rule management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { CloudinaryClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const formatSchema = z.enum(['json', 'markdown']).default('json');
const metadataTypeSchema = z.enum(['string', 'integer', 'date', 'enum', 'set']);

/**
 * Register all metadata-related tools
 */
export function registerMetadataTools(server: McpServer, client: CloudinaryClient): void {
  // ===========================================================================
  // List Metadata Fields
  // ===========================================================================
  server.tool(
    'cloudinary_list_metadata_fields',
    `List all structured metadata field definitions.

Args:
  - format: Response format`,
    {
      format: formatSchema,
    },
    async (params) => {
      try {
        const fields = await client.listMetadataFields();
        return formatResponse({ items: fields, count: fields.length, hasMore: false }, params.format, 'metadata_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Metadata Field
  // ===========================================================================
  server.tool(
    'cloudinary_get_metadata_field',
    `Get details of a specific metadata field.

Args:
  - fieldId: External ID of the field (required)
  - format: Response format`,
    {
      fieldId: z.string().describe('Field external ID'),
      format: formatSchema,
    },
    async (params) => {
      try {
        const field = await client.getMetadataField(params.fieldId);
        return formatResponse(field, params.format, 'metadata_field');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Metadata Field
  // ===========================================================================
  server.tool(
    'cloudinary_create_metadata_field',
    `Create a new structured metadata field.

Args:
  - externalId: Unique external ID for the field
  - label: Display label (required)
  - type: Field type - string, integer, date, enum, or set (required)
  - mandatory: Whether the field is required (default: false)
  - defaultValue: Default value for the field
  - datasource: For enum/set types, array of values with {value, external_id}`,
    {
      externalId: z.string().optional().describe('External ID'),
      label: z.string().describe('Display label'),
      type: metadataTypeSchema.describe('Field type'),
      mandatory: z.boolean().optional().describe('Is required'),
      defaultValue: z.unknown().optional().describe('Default value'),
      datasource: z.object({
        values: z.array(z.object({
          value: z.string(),
          external_id: z.string().optional(),
        })),
      }).optional().describe('Datasource for enum/set fields'),
    },
    async (params) => {
      try {
        const field = await client.createMetadataField({
          external_id: params.externalId,
          label: params.label,
          type: params.type,
          mandatory: params.mandatory,
          default_value: params.defaultValue,
          datasource: params.datasource,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata field created', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Metadata Field
  // ===========================================================================
  server.tool(
    'cloudinary_update_metadata_field',
    `Update an existing metadata field.

Args:
  - fieldId: External ID of the field (required)
  - label: New display label
  - mandatory: Whether the field is required
  - defaultValue: New default value`,
    {
      fieldId: z.string().describe('Field external ID'),
      label: z.string().optional(),
      mandatory: z.boolean().optional(),
      defaultValue: z.unknown().optional(),
    },
    async (params) => {
      try {
        const { fieldId, ...updates } = params;
        const field = await client.updateMetadataField(fieldId, {
          label: updates.label,
          mandatory: updates.mandatory,
          default_value: updates.defaultValue,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata field updated', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Metadata Field
  // ===========================================================================
  server.tool(
    'cloudinary_delete_metadata_field',
    `Delete a metadata field definition.

Args:
  - fieldId: External ID of the field to delete (required)`,
    {
      fieldId: z.string().describe('Field external ID'),
    },
    async (params) => {
      try {
        const result = await client.deleteMetadataField(params.fieldId);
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
  // Update Metadata Field Datasource
  // ===========================================================================
  server.tool(
    'cloudinary_update_metadata_datasource',
    `Update the datasource values for an enum/set metadata field.

Args:
  - fieldId: External ID of the field (required)
  - values: Array of datasource entries with {value, external_id} (required)`,
    {
      fieldId: z.string().describe('Field external ID'),
      values: z.array(z.object({
        value: z.string(),
        external_id: z.string().optional(),
      })).min(1).describe('Datasource values'),
    },
    async (params) => {
      try {
        const field = await client.updateMetadataFieldDatasource(params.fieldId, {
          values: params.values,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Datasource updated', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Datasource Entries
  // ===========================================================================
  server.tool(
    'cloudinary_delete_datasource_entries',
    `Soft-delete (deactivate) datasource entries for a metadata field.

Args:
  - fieldId: External ID of the field (required)
  - externalIds: Array of datasource entry external IDs to deactivate (required)`,
    {
      fieldId: z.string().describe('Field external ID'),
      externalIds: z.array(z.string()).min(1).describe('Entry external IDs'),
    },
    async (params) => {
      try {
        const field = await client.deleteDatasourceEntries(params.fieldId, params.externalIds);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Datasource entries deactivated', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore Datasource Entries
  // ===========================================================================
  server.tool(
    'cloudinary_restore_datasource_entries',
    `Restore (reactivate) previously deleted datasource entries.

Args:
  - fieldId: External ID of the field (required)
  - externalIds: Array of datasource entry external IDs to restore (required)`,
    {
      fieldId: z.string().describe('Field external ID'),
      externalIds: z.array(z.string()).min(1).describe('Entry external IDs'),
    },
    async (params) => {
      try {
        const field = await client.restoreDatasourceEntries(params.fieldId, params.externalIds);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Datasource entries restored', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Reorder Metadata Fields
  // ===========================================================================
  server.tool(
    'cloudinary_reorder_metadata_fields',
    `Reorder metadata fields.

Args:
  - order: Array of field external IDs in desired order (required)`,
    {
      order: z.array(z.string()).min(1).describe('Field external IDs in order'),
    },
    async (params) => {
      try {
        const fields = await client.reorderMetadataFields(params.order);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Fields reordered', fields }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Metadata Rules
  // ===========================================================================
  server.tool(
    'cloudinary_list_metadata_rules',
    `List all metadata rules.

Metadata rules automatically apply metadata based on conditions.

Args:
  - format: Response format`,
    {
      format: formatSchema,
    },
    async (params) => {
      try {
        const rules = await client.listMetadataRules();
        return formatResponse({ items: rules, count: rules.length, hasMore: false }, params.format, 'metadata_rules');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Metadata Rule
  // ===========================================================================
  server.tool(
    'cloudinary_create_metadata_rule',
    `Create a new metadata rule.

Args:
  - name: Rule name (required)
  - condition: Condition object defining when the rule applies (required)
  - result: Result object defining the metadata to apply (required)
  - state: Rule state - active or inactive (default: active)`,
    {
      name: z.string().describe('Rule name'),
      condition: z.record(z.string(), z.unknown()).describe('Condition object'),
      result: z.record(z.string(), z.unknown()).describe('Result object'),
      state: z.enum(['active', 'inactive']).optional().describe('Rule state'),
    },
    async (params) => {
      try {
        const rule = await client.createMetadataRule({
          name: params.name,
          condition: params.condition,
          result: params.result,
          state: params.state,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata rule created', rule }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Metadata Rule
  // ===========================================================================
  server.tool(
    'cloudinary_update_metadata_rule',
    `Update an existing metadata rule.

Args:
  - ruleId: Rule ID (required)
  - name: New rule name
  - condition: New condition object
  - result: New result object
  - state: New state (active or inactive)`,
    {
      ruleId: z.string().describe('Rule ID'),
      name: z.string().optional(),
      condition: z.record(z.string(), z.unknown()).optional(),
      result: z.record(z.string(), z.unknown()).optional(),
      state: z.enum(['active', 'inactive']).optional(),
    },
    async (params) => {
      try {
        const { ruleId, ...updates } = params;
        const rule = await client.updateMetadataRule(ruleId, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata rule updated', rule }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Metadata Rule
  // ===========================================================================
  server.tool(
    'cloudinary_delete_metadata_rule',
    `Delete a metadata rule.

Args:
  - ruleId: Rule ID to delete (required)`,
    {
      ruleId: z.string().describe('Rule ID'),
    },
    async (params) => {
      try {
        const result = await client.deleteMetadataRule(params.ruleId);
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
