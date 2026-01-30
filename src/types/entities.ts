/**
 * Cloudinary Entity Types
 *
 * Type definitions for Cloudinary API responses and requests.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Maximum number of results to return (default: 10, max: 500) */
  maxResults?: number;
  /** Cursor for pagination (next_cursor from previous response) */
  nextCursor?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (if available) */
  total?: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Cursor for next page */
  nextCursor?: string;
  /** Rate limit info */
  rateLimit?: RateLimitInfo;
}

export interface RateLimitInfo {
  /** Remaining requests */
  remaining: number;
  /** Reset timestamp */
  reset: number;
  /** Limit per period */
  limit: number;
}

// =============================================================================
// Resource Types
// =============================================================================

export type ResourceType = 'image' | 'video' | 'raw';
export type DeliveryType = 'upload' | 'private' | 'authenticated' | 'fetch' | 'facebook' | 'twitter' | 'gravatar' | 'youtube' | 'vimeo' | 'sprite' | 'multi' | 'text' | 'asset';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';

// =============================================================================
// Resource (Asset)
// =============================================================================

export interface Resource {
  /** The unique public identifier */
  public_id: string;
  /** Asset ID (immutable identifier) */
  asset_id: string;
  /** Resource format (jpg, png, mp4, etc) */
  format: string;
  /** Version number */
  version: number;
  /** Resource type (image, video, raw) */
  resource_type: ResourceType;
  /** Delivery type */
  type: DeliveryType;
  /** Creation timestamp */
  created_at: string;
  /** File size in bytes */
  bytes: number;
  /** Width in pixels (for images/videos) */
  width?: number;
  /** Height in pixels (for images/videos) */
  height?: number;
  /** Asset folder path */
  asset_folder?: string;
  /** Display name */
  display_name?: string;
  /** Secure URL */
  secure_url: string;
  /** URL */
  url: string;
  /** Tags array */
  tags?: string[];
  /** Context metadata */
  context?: Record<string, string>;
  /** Structured metadata */
  metadata?: Record<string, unknown>;
  /** Access mode */
  access_mode?: 'public' | 'authenticated';
  /** Access control list */
  access_control?: AccessControl[];
  /** Derived resources (transformations) */
  derived?: DerivedResource[];
  /** Moderation status */
  moderation_status?: ModerationStatus;
  /** Related assets */
  related_assets?: RelatedAsset[];
  /** Pages count (for multi-page documents) */
  pages?: number;
  /** Duration in seconds (for video/audio) */
  duration?: number;
  /** Frame rate (for video) */
  frame_rate?: number;
  /** Bit rate (for video/audio) */
  bit_rate?: number;
  /** Audio details */
  audio?: AudioInfo;
  /** Video details */
  video?: VideoInfo;
  /** Image analysis data */
  image_analysis?: ImageAnalysis;
  /** Faces detected */
  faces?: Face[];
  /** Colors */
  colors?: ColorInfo[];
  /** Predominant colors */
  predominant?: {
    google?: ColorInfo[];
    cloudinary?: ColorInfo[];
  };
  /** PHASH for similarity detection */
  phash?: string;
  /** Etag */
  etag?: string;
  /** Placeholder */
  placeholder?: boolean;
  /** Original filename */
  original_filename?: string;
}

export interface AccessControl {
  access_type: 'anonymous' | 'token';
  start?: string;
  end?: string;
}

export interface DerivedResource {
  transformation: string;
  format: string;
  bytes: number;
  id: string;
  url: string;
  secure_url: string;
}

export interface RelatedAsset {
  asset_id: string;
  public_id: string;
  resource_type: ResourceType;
  type: DeliveryType;
  format: string;
}

export interface AudioInfo {
  codec?: string;
  bit_rate?: string;
  frequency?: number;
  channels?: number;
  channel_layout?: string;
}

export interface VideoInfo {
  codec?: string;
  level?: number;
  profile?: string;
  bit_rate?: string;
  pix_format?: string;
}

export interface ImageAnalysis {
  face_count?: number;
  faces?: Face[];
  grayscale?: boolean;
  illustration_score?: number;
  transparent?: boolean;
  etag?: string;
}

export interface Face {
  coordinates: [number, number, number, number]; // [x, y, width, height]
  attributes?: Record<string, unknown>;
}

export interface ColorInfo {
  color: string;
  percent: number;
}

// =============================================================================
// Folder
// =============================================================================

export interface Folder {
  /** Folder name */
  name: string;
  /** Full folder path */
  path: string;
  /** External ID (if any) */
  external_id?: string;
}

// =============================================================================
// Transformation
// =============================================================================

export interface Transformation {
  /** Transformation name */
  name: string;
  /** Is it a named transformation */
  named: boolean;
  /** Allowed for strict transformations */
  allowed_for_strict: boolean;
  /** Used flag */
  used: boolean;
  /** Transformation string */
  transformation: string;
}

// =============================================================================
// Upload Preset
// =============================================================================

export interface UploadPreset {
  /** Preset name */
  name: string;
  /** Is unsigned upload allowed */
  unsigned: boolean;
  /** Settings */
  settings: Record<string, unknown>;
}

// =============================================================================
// Streaming Profile
// =============================================================================

export interface StreamingProfile {
  /** Profile name */
  name: string;
  /** Display name */
  display_name?: string;
  /** Is predefined profile */
  predefined?: boolean;
  /** Profile representations */
  representations: StreamingRepresentation[];
}

export interface StreamingRepresentation {
  transformation: Record<string, unknown>;
}

// =============================================================================
// Upload Mapping
// =============================================================================

export interface UploadMapping {
  /** Folder */
  folder: string;
  /** Template URL */
  template: string;
}

// =============================================================================
// Metadata Field
// =============================================================================

export interface MetadataField {
  /** Field external ID */
  external_id: string;
  /** Field label */
  label: string;
  /** Field type */
  type: MetadataFieldType;
  /** Is mandatory */
  mandatory: boolean;
  /** Default value */
  default_value?: unknown;
  /** Validation rules */
  validation?: MetadataValidation;
  /** Datasource for enum/set fields */
  datasource?: MetadataDatasource;
  /** Restrictions */
  restrictions?: MetadataRestrictions;
}

export type MetadataFieldType = 'string' | 'integer' | 'date' | 'enum' | 'set';

export interface MetadataValidation {
  type: string;
  min?: number;
  max?: number;
  equals?: unknown;
  less_than?: unknown;
  greater_than?: unknown;
}

export interface MetadataDatasource {
  values: MetadataDatasourceEntry[];
}

export interface MetadataDatasourceEntry {
  value: string;
  external_id?: string;
  state?: 'active' | 'inactive';
}

export interface MetadataRestrictions {
  readonly_ui?: boolean;
}

// =============================================================================
// Metadata Rule
// =============================================================================

export interface MetadataRule {
  /** Rule ID */
  id: string;
  /** Rule name */
  name: string;
  /** Rule condition */
  condition: Record<string, unknown>;
  /** Rule result */
  result: Record<string, unknown>;
  /** Rule state */
  state: 'active' | 'inactive';
}

// =============================================================================
// Usage Statistics
// =============================================================================

export interface Usage {
  /** Plan name */
  plan: string;
  /** Last updated */
  last_updated: string;
  /** Transformations usage */
  transformations: UsageMetric;
  /** Objects usage */
  objects: UsageMetric;
  /** Bandwidth usage */
  bandwidth: UsageMetric;
  /** Storage usage */
  storage: UsageMetric;
  /** Credits usage */
  credits: UsageMetric;
  /** Requests count */
  requests: number;
  /** Resources count */
  resources: number;
  /** Derived resources count */
  derived_resources: number;
  /** Media limits */
  media_limits?: MediaLimits;
}

export interface UsageMetric {
  usage: number;
  credits_usage?: number;
  limit?: number;
  used_percent?: number;
}

export interface MediaLimits {
  image_max_size_bytes: number;
  video_max_size_bytes: number;
  raw_max_size_bytes: number;
  image_max_px: number;
  asset_max_total_px: number;
}

// =============================================================================
// Search
// =============================================================================

export interface SearchParams {
  /** Search expression */
  expression?: string;
  /** Sort by field */
  sortBy?: Array<{ field: string; direction: 'asc' | 'desc' }>;
  /** Maximum results */
  maxResults?: number;
  /** Next cursor for pagination */
  nextCursor?: string;
  /** Aggregate fields */
  aggregate?: string[];
  /** Fields to return */
  withField?: string[];
}

export interface SearchResult {
  /** Total count */
  total_count: number;
  /** Time taken */
  time: number;
  /** Resources */
  resources: Resource[];
  /** Next cursor */
  next_cursor?: string;
  /** Aggregations */
  aggregations?: Record<string, AggregationResult>;
  /** Rate limit info */
  rate_limit_allowed?: number;
  rate_limit_remaining?: number;
  rate_limit_reset_at?: string;
}

export interface AggregationResult {
  value: Record<string, number>;
}

// =============================================================================
// Tags
// =============================================================================

export interface TagsResult {
  tags: string[];
  next_cursor?: string;
}

// =============================================================================
// Config
// =============================================================================

export interface CloudinaryConfig {
  cloud_name: string;
  api_key: string;
  settings: Record<string, unknown>;
}

// =============================================================================
// Analysis
// =============================================================================

export interface AnalysisResult {
  data: Record<string, unknown>;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
