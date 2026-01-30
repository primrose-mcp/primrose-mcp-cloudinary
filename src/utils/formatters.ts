/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Folder,
  MetadataField,
  PaginatedResponse,
  Resource,
  ResponseFormat,
  StreamingProfile,
  Transformation,
  UploadMapping,
  UploadPreset,
  Usage,
} from '../types/entities.js';
import { CloudinaryApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof CloudinaryApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore) {
    lines.push(`**More available:** Yes (cursor: \`${data.nextCursor}\`)`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'resources':
      lines.push(formatResourcesTable(data.items as Resource[]));
      break;
    case 'folders':
      lines.push(formatFoldersTable(data.items as Folder[]));
      break;
    case 'transformations':
      lines.push(formatTransformationsTable(data.items as Transformation[]));
      break;
    case 'presets':
      lines.push(formatPresetsTable(data.items as UploadPreset[]));
      break;
    case 'mappings':
      lines.push(formatMappingsTable(data.items as UploadMapping[]));
      break;
    case 'profiles':
      lines.push(formatProfilesTable(data.items as StreamingProfile[]));
      break;
    case 'metadata_fields':
      lines.push(formatMetadataFieldsTable(data.items as MetadataField[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format resources as Markdown table
 */
function formatResourcesTable(resources: Resource[]): string {
  const lines: string[] = [];
  lines.push('| Public ID | Type | Format | Size | Dimensions | Created |');
  lines.push('|---|---|---|---|---|---|');

  for (const resource of resources) {
    const dimensions =
      resource.width && resource.height ? `${resource.width}x${resource.height}` : '-';
    const size = resource.bytes ? formatBytes(resource.bytes) : '-';
    const created = resource.created_at ? formatDate(resource.created_at) : '-';
    lines.push(
      `| ${resource.public_id} | ${resource.resource_type}/${resource.type} | ${resource.format} | ${size} | ${dimensions} | ${created} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format folders as Markdown table
 */
function formatFoldersTable(folders: Folder[]): string {
  const lines: string[] = [];
  lines.push('| Name | Path |');
  lines.push('|---|---|');

  for (const folder of folders) {
    lines.push(`| ${folder.name} | ${folder.path} |`);
  }

  return lines.join('\n');
}

/**
 * Format transformations as Markdown table
 */
function formatTransformationsTable(transformations: Transformation[]): string {
  const lines: string[] = [];
  lines.push('| Name | Transformation | Named | Allowed for Strict |');
  lines.push('|---|---|---|---|');

  for (const t of transformations) {
    lines.push(
      `| ${t.name || '-'} | \`${t.transformation}\` | ${t.named ? 'Yes' : 'No'} | ${t.allowed_for_strict ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format upload presets as Markdown table
 */
function formatPresetsTable(presets: UploadPreset[]): string {
  const lines: string[] = [];
  lines.push('| Name | Unsigned |');
  lines.push('|---|---|');

  for (const preset of presets) {
    lines.push(`| ${preset.name} | ${preset.unsigned ? 'Yes' : 'No'} |`);
  }

  return lines.join('\n');
}

/**
 * Format upload mappings as Markdown table
 */
function formatMappingsTable(mappings: UploadMapping[]): string {
  const lines: string[] = [];
  lines.push('| Folder | Template |');
  lines.push('|---|---|');

  for (const mapping of mappings) {
    lines.push(`| ${mapping.folder} | ${mapping.template} |`);
  }

  return lines.join('\n');
}

/**
 * Format streaming profiles as Markdown table
 */
function formatProfilesTable(profiles: StreamingProfile[]): string {
  const lines: string[] = [];
  lines.push('| Name | Display Name | Predefined | Representations |');
  lines.push('|---|---|---|---|');

  for (const profile of profiles) {
    lines.push(
      `| ${profile.name} | ${profile.display_name || '-'} | ${profile.predefined ? 'Yes' : 'No'} | ${profile.representations.length} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format metadata fields as Markdown table
 */
function formatMetadataFieldsTable(fields: MetadataField[]): string {
  const lines: string[] = [];
  lines.push('| External ID | Label | Type | Mandatory |');
  lines.push('|---|---|---|---|');

  for (const field of fields) {
    lines.push(
      `| ${field.external_id} | ${field.label} | ${field.type} | ${field.mandatory ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  if (entityType === 'tags') {
    return formatTagsAsMarkdown(data as string[]);
  }
  return formatGenericTable(data);
}

/**
 * Format tags as Markdown
 */
function formatTagsAsMarkdown(tags: string[]): string {
  const lines: string[] = [];
  lines.push('## Tags');
  lines.push('');
  lines.push(tags.map((t) => `- \`${t}\``).join('\n'));
  return lines.join('\n');
}

/**
 * Format usage as Markdown
 */
export function formatUsageAsMarkdown(usage: Usage): string {
  const lines: string[] = [];
  lines.push('## Cloudinary Usage');
  lines.push('');
  lines.push(`**Plan:** ${usage.plan}`);
  lines.push(`**Last Updated:** ${usage.last_updated}`);
  lines.push('');
  lines.push('### Resource Counts');
  lines.push(`- **Resources:** ${usage.resources}`);
  lines.push(`- **Derived Resources:** ${usage.derived_resources}`);
  lines.push(`- **Requests:** ${usage.requests}`);
  lines.push('');
  lines.push('### Usage Metrics');
  lines.push('| Metric | Usage | Limit | Used % |');
  lines.push('|---|---|---|---|');
  lines.push(formatUsageMetricRow('Transformations', usage.transformations));
  lines.push(formatUsageMetricRow('Storage', usage.storage));
  lines.push(formatUsageMetricRow('Bandwidth', usage.bandwidth));
  lines.push(formatUsageMetricRow('Credits', usage.credits));

  return lines.join('\n');
}

function formatUsageMetricRow(
  name: string,
  metric: { usage: number; limit?: number; used_percent?: number }
): string {
  const limit = metric.limit !== undefined ? metric.limit.toString() : '-';
  const percent = metric.used_percent !== undefined ? `${metric.used_percent.toFixed(1)}%` : '-';
  return `| ${name} | ${metric.usage} | ${limit} | ${percent} |`;
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (snake_case to Title Case)
 */
function formatKey(key: string): string {
  return key
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format bytes to human readable
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Format date to readable string
 */
function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}
