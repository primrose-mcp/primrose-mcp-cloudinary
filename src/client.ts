/**
 * Cloudinary Admin API Client
 *
 * Comprehensive client for Cloudinary Admin API.
 * Supports all major operations: resources, folders, transformations,
 * upload presets, streaming profiles, metadata fields, and more.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  AnalysisResult,
  CloudinaryConfig,
  DeliveryType,
  Folder,
  MetadataDatasource,
  MetadataField,
  MetadataRule,
  ModerationStatus,
  PaginatedResponse,
  Resource,
  ResourceType,
  SearchParams,
  SearchResult,
  StreamingProfile,
  TagsResult,
  Transformation,
  UploadMapping,
  UploadPreset,
  Usage,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, CloudinaryApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

/**
 * Default API base URL - can be overridden for EU/AP regions
 */
const DEFAULT_API_BASE_URL = 'https://api.cloudinary.com/v1_1';

// =============================================================================
// Client Interface
// =============================================================================

export interface CloudinaryClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;
  ping(): Promise<{ status: string }>;
  config(): Promise<CloudinaryConfig>;

  // Usage
  getUsage(date?: string): Promise<Usage>;

  // Resources
  listResourceTypes(): Promise<{ resource_types: string[] }>;
  listResources(params?: ListResourcesParams): Promise<PaginatedResponse<Resource>>;
  listResourcesByTag(
    tag: string,
    resourceType?: ResourceType,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Resource>>;
  listResourcesByModeration(
    kind: string,
    status: ModerationStatus,
    resourceType?: ResourceType,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Resource>>;
  listResourcesByContext(
    key: string,
    value?: string,
    resourceType?: ResourceType,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Resource>>;
  listResourcesByIds(
    publicIds: string[],
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<PaginatedResponse<Resource>>;
  listResourcesByAssetIds(assetIds: string[]): Promise<PaginatedResponse<Resource>>;
  listResourcesByAssetFolder(folder: string, params?: PaginationParams): Promise<PaginatedResponse<Resource>>;
  getResource(
    publicId: string,
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<Resource>;
  getResourceByAssetId(assetId: string): Promise<Resource>;
  updateResource(
    publicId: string,
    updates: ResourceUpdateParams,
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<Resource>;
  deleteResources(
    publicIds: string[],
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<DeleteResult>;
  deleteResourcesByPrefix(
    prefix: string,
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<DeleteResult>;
  deleteResourcesByTag(
    tag: string,
    resourceType?: ResourceType
  ): Promise<DeleteResult>;
  deleteAllResources(
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<DeleteResult>;
  restoreResources(
    publicIds: string[],
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<Resource[]>;

  // Derived Resources
  deleteDerivedResources(derivedResourceIds: string[]): Promise<DeleteResult>;
  deleteDerivedByTransformation(
    publicIds: string[],
    transformations: string[],
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<DeleteResult>;

  // Related Assets
  addRelatedAssets(
    publicId: string,
    assetsToRelate: string[],
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<{ success: boolean }>;
  addRelatedAssetsByAssetIds(
    assetId: string,
    assetsToRelate: string[]
  ): Promise<{ success: boolean }>;
  deleteRelatedAssets(
    publicId: string,
    assetsToUnrelate: string[],
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<{ success: boolean }>;
  deleteRelatedAssetsByAssetIds(
    assetId: string,
    assetsToUnrelate: string[]
  ): Promise<{ success: boolean }>;

  // Visual Search
  visualSearch(imageUrl?: string, imageAssetId?: string, text?: string): Promise<SearchResult>;

  // Search
  search(params: SearchParams): Promise<SearchResult>;

  // Tags
  listTags(resourceType?: ResourceType, prefix?: string, params?: PaginationParams): Promise<TagsResult>;

  // Folders
  listRootFolders(params?: PaginationParams): Promise<PaginatedResponse<Folder>>;
  listSubfolders(path: string, params?: PaginationParams): Promise<PaginatedResponse<Folder>>;
  createFolder(path: string): Promise<Folder>;
  renameFolder(fromPath: string, toPath: string): Promise<{ from: string; to: string }>;
  deleteFolder(path: string): Promise<{ deleted: string[] }>;

  // Transformations
  listTransformations(params?: TransformationListParams): Promise<PaginatedResponse<Transformation>>;
  getTransformation(name: string): Promise<Transformation>;
  createTransformation(name: string, transformation: string): Promise<Transformation>;
  updateTransformation(name: string, updates: TransformationUpdateParams): Promise<Transformation>;
  deleteTransformation(name: string): Promise<{ message: string }>;

  // Upload Presets
  listUploadPresets(params?: PaginationParams): Promise<PaginatedResponse<UploadPreset>>;
  getUploadPreset(name: string): Promise<UploadPreset>;
  createUploadPreset(params: UploadPresetParams): Promise<UploadPreset>;
  updateUploadPreset(name: string, params: Partial<UploadPresetParams>): Promise<UploadPreset>;
  deleteUploadPreset(name: string): Promise<{ message: string }>;

  // Upload Mappings
  listUploadMappings(params?: PaginationParams): Promise<PaginatedResponse<UploadMapping>>;
  getUploadMapping(folder: string): Promise<UploadMapping>;
  createUploadMapping(folder: string, template: string): Promise<UploadMapping>;
  updateUploadMapping(folder: string, template: string): Promise<UploadMapping>;
  deleteUploadMapping(folder: string): Promise<{ message: string }>;

  // Streaming Profiles
  listStreamingProfiles(): Promise<StreamingProfile[]>;
  getStreamingProfile(name: string): Promise<StreamingProfile>;
  createStreamingProfile(params: StreamingProfileParams): Promise<StreamingProfile>;
  updateStreamingProfile(name: string, params: Partial<StreamingProfileParams>): Promise<StreamingProfile>;
  deleteStreamingProfile(name: string): Promise<{ message: string }>;

  // Access Mode
  updateResourcesAccessModeByPrefix(
    prefix: string,
    accessMode: 'public' | 'authenticated',
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<{ updated: Resource[] }>;
  updateResourcesAccessModeByTag(
    tag: string,
    accessMode: 'public' | 'authenticated',
    resourceType?: ResourceType
  ): Promise<{ updated: Resource[] }>;
  updateResourcesAccessModeByIds(
    publicIds: string[],
    accessMode: 'public' | 'authenticated',
    resourceType?: ResourceType,
    deliveryType?: DeliveryType
  ): Promise<{ updated: Resource[] }>;

  // Metadata Fields
  listMetadataFields(): Promise<MetadataField[]>;
  getMetadataField(fieldId: string): Promise<MetadataField>;
  createMetadataField(params: MetadataFieldParams): Promise<MetadataField>;
  updateMetadataField(fieldId: string, params: Partial<MetadataFieldParams>): Promise<MetadataField>;
  deleteMetadataField(fieldId: string): Promise<{ message: string }>;
  updateMetadataFieldDatasource(fieldId: string, datasource: MetadataDatasource): Promise<MetadataField>;
  deleteDatasourceEntries(fieldId: string, externalIds: string[]): Promise<MetadataField>;
  restoreDatasourceEntries(fieldId: string, externalIds: string[]): Promise<MetadataField>;
  reorderMetadataFieldDatasource(fieldId: string, order: string[]): Promise<MetadataField>;
  reorderMetadataFields(order: string[]): Promise<MetadataField[]>;

  // Metadata Rules
  listMetadataRules(): Promise<MetadataRule[]>;
  createMetadataRule(params: MetadataRuleParams): Promise<MetadataRule>;
  updateMetadataRule(ruleId: string, params: Partial<MetadataRuleParams>): Promise<MetadataRule>;
  deleteMetadataRule(ruleId: string): Promise<{ message: string }>;

  // Analysis
  analyze(inputType: string, uri: string, analysisType: string): Promise<AnalysisResult>;

  // Publish
  publishResources(
    publicIds: string[],
    resourceType?: ResourceType
  ): Promise<{ published: string[] }>;
}

// =============================================================================
// Parameter Types
// =============================================================================

export interface PaginationParams {
  maxResults?: number;
  nextCursor?: string;
}

export interface ListResourcesParams extends PaginationParams {
  resourceType?: ResourceType;
  deliveryType?: DeliveryType;
  prefix?: string;
  tags?: boolean;
  context?: boolean;
  moderations?: boolean;
  metadata?: boolean;
}

export interface ResourceUpdateParams {
  tags?: string[];
  context?: Record<string, string>;
  metadata?: Record<string, unknown>;
  moderationStatus?: ModerationStatus;
  accessControl?: Array<{ access_type: string; start?: string; end?: string }>;
  autoTagging?: number;
  backgroundRemoval?: string;
  rawConvert?: string;
  categorization?: string;
  detection?: string;
  ocr?: string;
  qualityAnalysis?: boolean;
  accessibilityAnalysis?: boolean;
  assetFolder?: string;
  displayName?: string;
  uniqueDisplayName?: boolean;
}

export interface TransformationListParams extends PaginationParams {
  named?: boolean;
}

export interface TransformationUpdateParams {
  allowedForStrict?: boolean;
  unsafeUpdate?: string;
}

export interface UploadPresetParams {
  name: string;
  unsigned?: boolean;
  folder?: string;
  resourceType?: string;
  deliveryType?: string;
  tags?: string;
  context?: Record<string, string>;
  transformation?: string;
  format?: string;
  allowedFormats?: string[];
  accessMode?: 'public' | 'authenticated';
  autoTagging?: number;
  categorization?: string;
  detection?: string;
  ocr?: string;
  backgroundRemoval?: string;
  moderation?: string;
  notification_url?: string;
  eager?: string;
  eagerAsync?: boolean;
  eagerNotificationUrl?: string;
  overwrite?: boolean;
  useFilename?: boolean;
  uniqueFilename?: boolean;
  filenameOverride?: string;
  discardOriginalFilename?: boolean;
  backup?: boolean;
  returnDeleteToken?: boolean;
  phash?: boolean;
  exif?: boolean;
  colors?: boolean;
  faces?: boolean;
  imageMetadata?: boolean;
  mediaMetadata?: boolean;
  qualityAnalysis?: boolean;
  accessibilityAnalysis?: boolean;
  cinemegraph_analysis?: boolean;
}

export interface StreamingProfileParams {
  name?: string;
  displayName?: string;
  representations: Array<{
    transformation: Record<string, unknown>;
  }>;
}

export interface MetadataFieldParams {
  external_id?: string;
  label: string;
  type: 'string' | 'integer' | 'date' | 'enum' | 'set';
  mandatory?: boolean;
  default_value?: unknown;
  validation?: {
    type: string;
    min?: number;
    max?: number;
    equals?: unknown;
    less_than?: unknown;
    greater_than?: unknown;
  };
  datasource?: MetadataDatasource;
  restrictions?: {
    readonly_ui?: boolean;
  };
}

export interface MetadataRuleParams {
  name: string;
  condition: Record<string, unknown>;
  result: Record<string, unknown>;
  state?: 'active' | 'inactive';
}

export interface DeleteResult {
  deleted: Record<string, string>;
  deleted_counts?: Record<string, number>;
  partial?: boolean;
}

// =============================================================================
// Client Implementation
// =============================================================================

class CloudinaryClientImpl implements CloudinaryClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    // Use tenant-provided base URL or fall back to default
    const baseUrl = credentials.baseUrl || DEFAULT_API_BASE_URL;
    this.baseUrl = `${baseUrl}/${credentials.cloudName}`;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (!this.credentials.apiKey || !this.credentials.apiSecret) {
      throw new AuthenticationError(
        'Missing credentials. Include X-Cloudinary-API-Key and X-Cloudinary-API-Secret headers.'
      );
    }

    const auth = btoa(`${this.credentials.apiKey}:${this.credentials.apiSecret}`);
    return {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const resetAt = response.headers.get('X-FeatureRateLimit-Reset');
      const retryAfter = resetAt ? Math.ceil((new Date(resetAt).getTime() - Date.now()) / 1000) : 60;
      throw new RateLimitError('Rate limit exceeded', retryAfter);
    }

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your Cloudinary credentials.');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.error?.message || errorJson.message || message;
      } catch {
        // Use default message
      }
      throw new CloudinaryApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.ping();
      return { connected: true, message: 'Successfully connected to Cloudinary' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  async ping(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/ping');
  }

  async config(): Promise<CloudinaryConfig> {
    return this.request<CloudinaryConfig>('/config');
  }

  // ===========================================================================
  // Usage
  // ===========================================================================

  async getUsage(date?: string): Promise<Usage> {
    const endpoint = date ? `/usage/${date}` : '/usage';
    return this.request<Usage>(endpoint);
  }

  // ===========================================================================
  // Resources
  // ===========================================================================

  async listResourceTypes(): Promise<{ resource_types: string[] }> {
    return this.request<{ resource_types: string[] }>('/resources');
  }

  async listResources(params: ListResourcesParams = {}): Promise<PaginatedResponse<Resource>> {
    const { resourceType = 'image', deliveryType = 'upload', ...rest } = params;
    const queryParams = this.buildQueryParams(rest);
    const endpoint = `/resources/${resourceType}/${deliveryType}${queryParams ? `?${queryParams}` : ''}`;
    const response = await this.request<{
      resources: Resource[];
      next_cursor?: string;
      rate_limit_remaining?: number;
    }>(endpoint);
    return this.mapResourcesResponse(response);
  }

  async listResourcesByTag(
    tag: string,
    resourceType: ResourceType = 'image',
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<Resource>> {
    const queryParams = this.buildQueryParams(params);
    const endpoint = `/resources/${resourceType}/tags/${encodeURIComponent(tag)}${queryParams ? `?${queryParams}` : ''}`;
    const response = await this.request<{ resources: Resource[]; next_cursor?: string }>(endpoint);
    return this.mapResourcesResponse(response);
  }

  async listResourcesByModeration(
    kind: string,
    status: ModerationStatus,
    resourceType: ResourceType = 'image',
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<Resource>> {
    const queryParams = this.buildQueryParams(params);
    const endpoint = `/resources/${resourceType}/moderations/${kind}/${status}${queryParams ? `?${queryParams}` : ''}`;
    const response = await this.request<{ resources: Resource[]; next_cursor?: string }>(endpoint);
    return this.mapResourcesResponse(response);
  }

  async listResourcesByContext(
    key: string,
    value?: string,
    resourceType: ResourceType = 'image',
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<Resource>> {
    const queryParams = this.buildQueryParams({ ...params, key, value });
    const endpoint = `/resources/${resourceType}/context${queryParams ? `?${queryParams}` : ''}`;
    const response = await this.request<{ resources: Resource[]; next_cursor?: string }>(endpoint);
    return this.mapResourcesResponse(response);
  }

  async listResourcesByIds(
    publicIds: string[],
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<PaginatedResponse<Resource>> {
    const endpoint = `/resources/${resourceType}/${deliveryType}`;
    const response = await this.request<{ resources: Resource[] }>(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ public_ids: publicIds }),
    });
    return this.mapResourcesResponse(response);
  }

  async listResourcesByAssetIds(assetIds: string[]): Promise<PaginatedResponse<Resource>> {
    const response = await this.request<{ resources: Resource[] }>('/resources/by_asset_ids', {
      method: 'GET',
      body: JSON.stringify({ asset_ids: assetIds }),
    });
    return this.mapResourcesResponse(response);
  }

  async listResourcesByAssetFolder(
    folder: string,
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<Resource>> {
    const queryParams = this.buildQueryParams({ ...params, asset_folder: folder });
    const response = await this.request<{ resources: Resource[]; next_cursor?: string }>(
      `/resources/by_asset_folder?${queryParams}`
    );
    return this.mapResourcesResponse(response);
  }

  async getResource(
    publicId: string,
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<Resource> {
    return this.request<Resource>(
      `/resources/${resourceType}/${deliveryType}/${encodeURIComponent(publicId)}`
    );
  }

  async getResourceByAssetId(assetId: string): Promise<Resource> {
    return this.request<Resource>(`/resources/${assetId}`);
  }

  async updateResource(
    publicId: string,
    updates: ResourceUpdateParams,
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<Resource> {
    return this.request<Resource>(
      `/resources/${resourceType}/${deliveryType}/${encodeURIComponent(publicId)}`,
      {
        method: 'POST',
        body: JSON.stringify(this.mapUpdateParams(updates)),
      }
    );
  }

  async deleteResources(
    publicIds: string[],
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/resources/${resourceType}/${deliveryType}`, {
      method: 'DELETE',
      body: JSON.stringify({ public_ids: publicIds }),
    });
  }

  async deleteResourcesByPrefix(
    prefix: string,
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/resources/${resourceType}/${deliveryType}`, {
      method: 'DELETE',
      body: JSON.stringify({ prefix }),
    });
  }

  async deleteResourcesByTag(
    tag: string,
    resourceType: ResourceType = 'image'
  ): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/resources/${resourceType}/tags/${encodeURIComponent(tag)}`, {
      method: 'DELETE',
    });
  }

  async deleteAllResources(
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/resources/${resourceType}/${deliveryType}`, {
      method: 'DELETE',
      body: JSON.stringify({ all: true }),
    });
  }

  async restoreResources(
    publicIds: string[],
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<Resource[]> {
    const response = await this.request<{ resources: Resource[] }>(
      `/resources/${resourceType}/${deliveryType}/restore`,
      {
        method: 'POST',
        body: JSON.stringify({ public_ids: publicIds }),
      }
    );
    return response.resources;
  }

  // ===========================================================================
  // Derived Resources
  // ===========================================================================

  async deleteDerivedResources(derivedResourceIds: string[]): Promise<DeleteResult> {
    return this.request<DeleteResult>('/derived_resources', {
      method: 'DELETE',
      body: JSON.stringify({ derived_resource_ids: derivedResourceIds }),
    });
  }

  async deleteDerivedByTransformation(
    publicIds: string[],
    transformations: string[],
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/resources/${resourceType}/${deliveryType}`, {
      method: 'DELETE',
      body: JSON.stringify({
        public_ids: publicIds,
        transformations,
        keep_original: true,
      }),
    });
  }

  // ===========================================================================
  // Related Assets
  // ===========================================================================

  async addRelatedAssets(
    publicId: string,
    assetsToRelate: string[],
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(
      `/resources/related_assets/${resourceType}/${deliveryType}/${encodeURIComponent(publicId)}`,
      {
        method: 'POST',
        body: JSON.stringify({ assets_to_relate: assetsToRelate }),
      }
    );
  }

  async addRelatedAssetsByAssetIds(
    assetId: string,
    assetsToRelate: string[]
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/resources/related_assets/${assetId}`, {
      method: 'POST',
      body: JSON.stringify({ assets_to_relate: assetsToRelate }),
    });
  }

  async deleteRelatedAssets(
    publicId: string,
    assetsToUnrelate: string[],
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(
      `/resources/related_assets/${resourceType}/${deliveryType}/${encodeURIComponent(publicId)}`,
      {
        method: 'DELETE',
        body: JSON.stringify({ assets_to_unrelate: assetsToUnrelate }),
      }
    );
  }

  async deleteRelatedAssetsByAssetIds(
    assetId: string,
    assetsToUnrelate: string[]
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/resources/related_assets/${assetId}`, {
      method: 'DELETE',
      body: JSON.stringify({ assets_to_unrelate: assetsToUnrelate }),
    });
  }

  // ===========================================================================
  // Visual Search
  // ===========================================================================

  async visualSearch(
    imageUrl?: string,
    imageAssetId?: string,
    text?: string
  ): Promise<SearchResult> {
    const body: Record<string, string> = {};
    if (imageUrl) body.image_url = imageUrl;
    if (imageAssetId) body.image_asset_id = imageAssetId;
    if (text) body.text = text;

    return this.request<SearchResult>('/resources/visual_search', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async search(params: SearchParams): Promise<SearchResult> {
    const body: Record<string, unknown> = {};
    if (params.expression) body.expression = params.expression;
    if (params.sortBy) body.sort_by = params.sortBy;
    if (params.maxResults) body.max_results = params.maxResults;
    if (params.nextCursor) body.next_cursor = params.nextCursor;
    if (params.aggregate) body.aggregate = params.aggregate;
    if (params.withField) body.with_field = params.withField;

    return this.request<SearchResult>('/resources/search', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  // ===========================================================================
  // Tags
  // ===========================================================================

  async listTags(
    resourceType: ResourceType = 'image',
    prefix?: string,
    params: PaginationParams = {}
  ): Promise<TagsResult> {
    const queryParams = this.buildQueryParams({ ...params, prefix });
    const endpoint = `/tags/${resourceType}${queryParams ? `?${queryParams}` : ''}`;
    return this.request<TagsResult>(endpoint);
  }

  // ===========================================================================
  // Folders
  // ===========================================================================

  async listRootFolders(params: PaginationParams = {}): Promise<PaginatedResponse<Folder>> {
    const queryParams = this.buildQueryParams(params);
    const response = await this.request<{ folders: Folder[]; next_cursor?: string }>(
      `/folders${queryParams ? `?${queryParams}` : ''}`
    );
    return this.mapFoldersResponse(response);
  }

  async listSubfolders(path: string, params: PaginationParams = {}): Promise<PaginatedResponse<Folder>> {
    const queryParams = this.buildQueryParams(params);
    const response = await this.request<{ folders: Folder[]; next_cursor?: string }>(
      `/folders/${encodeURIComponent(path)}${queryParams ? `?${queryParams}` : ''}`
    );
    return this.mapFoldersResponse(response);
  }

  async createFolder(path: string): Promise<Folder> {
    const response = await this.request<{ success: boolean; path: string; name: string }>(
      `/folders/${encodeURIComponent(path)}`,
      { method: 'POST' }
    );
    return { name: response.name, path: response.path };
  }

  async renameFolder(fromPath: string, toPath: string): Promise<{ from: string; to: string }> {
    return this.request<{ from: string; to: string }>(
      `/folders/${encodeURIComponent(fromPath)}`,
      {
        method: 'PUT',
        body: JSON.stringify({ to_folder: toPath }),
      }
    );
  }

  async deleteFolder(path: string): Promise<{ deleted: string[] }> {
    return this.request<{ deleted: string[] }>(`/folders/${encodeURIComponent(path)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Transformations
  // ===========================================================================

  async listTransformations(params: TransformationListParams = {}): Promise<PaginatedResponse<Transformation>> {
    const queryParams = this.buildQueryParams(params);
    const response = await this.request<{ transformations: Transformation[]; next_cursor?: string }>(
      `/transformations${queryParams ? `?${queryParams}` : ''}`
    );
    return {
      items: response.transformations,
      count: response.transformations.length,
      hasMore: !!response.next_cursor,
      nextCursor: response.next_cursor,
    };
  }

  async getTransformation(name: string): Promise<Transformation> {
    return this.request<Transformation>(`/transformations?transformation=${encodeURIComponent(name)}`);
  }

  async createTransformation(name: string, transformation: string): Promise<Transformation> {
    return this.request<Transformation>('/transformations', {
      method: 'POST',
      body: JSON.stringify({ name, transformation }),
    });
  }

  async updateTransformation(name: string, updates: TransformationUpdateParams): Promise<Transformation> {
    const body: Record<string, unknown> = { transformation: name };
    if (updates.allowedForStrict !== undefined) body.allowed_for_strict = updates.allowedForStrict;
    if (updates.unsafeUpdate) body.unsafe_update = updates.unsafeUpdate;

    return this.request<Transformation>('/transformations', {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteTransformation(name: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `/transformations?transformation=${encodeURIComponent(name)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Upload Presets
  // ===========================================================================

  async listUploadPresets(params: PaginationParams = {}): Promise<PaginatedResponse<UploadPreset>> {
    const queryParams = this.buildQueryParams(params);
    const response = await this.request<{ presets: UploadPreset[]; next_cursor?: string }>(
      `/upload_presets${queryParams ? `?${queryParams}` : ''}`
    );
    return {
      items: response.presets,
      count: response.presets.length,
      hasMore: !!response.next_cursor,
      nextCursor: response.next_cursor,
    };
  }

  async getUploadPreset(name: string): Promise<UploadPreset> {
    return this.request<UploadPreset>(`/upload_presets/${encodeURIComponent(name)}`);
  }

  async createUploadPreset(params: UploadPresetParams): Promise<UploadPreset> {
    return this.request<UploadPreset>('/upload_presets', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async updateUploadPreset(name: string, params: Partial<UploadPresetParams>): Promise<UploadPreset> {
    return this.request<UploadPreset>(`/upload_presets/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  async deleteUploadPreset(name: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/upload_presets/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Upload Mappings
  // ===========================================================================

  async listUploadMappings(params: PaginationParams = {}): Promise<PaginatedResponse<UploadMapping>> {
    const queryParams = this.buildQueryParams(params);
    const response = await this.request<{ mappings: UploadMapping[]; next_cursor?: string }>(
      `/upload_mappings${queryParams ? `?${queryParams}` : ''}`
    );
    return {
      items: response.mappings || [],
      count: response.mappings?.length || 0,
      hasMore: !!response.next_cursor,
      nextCursor: response.next_cursor,
    };
  }

  async getUploadMapping(folder: string): Promise<UploadMapping> {
    return this.request<UploadMapping>(`/upload_mappings?folder=${encodeURIComponent(folder)}`);
  }

  async createUploadMapping(folder: string, template: string): Promise<UploadMapping> {
    return this.request<UploadMapping>('/upload_mappings', {
      method: 'POST',
      body: JSON.stringify({ folder, template }),
    });
  }

  async updateUploadMapping(folder: string, template: string): Promise<UploadMapping> {
    return this.request<UploadMapping>('/upload_mappings', {
      method: 'PUT',
      body: JSON.stringify({ folder, template }),
    });
  }

  async deleteUploadMapping(folder: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/upload_mappings?folder=${encodeURIComponent(folder)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Streaming Profiles
  // ===========================================================================

  async listStreamingProfiles(): Promise<StreamingProfile[]> {
    const response = await this.request<{ data: StreamingProfile[] }>('/streaming_profiles');
    return response.data;
  }

  async getStreamingProfile(name: string): Promise<StreamingProfile> {
    const response = await this.request<{ data: StreamingProfile }>(
      `/streaming_profiles/${encodeURIComponent(name)}`
    );
    return response.data;
  }

  async createStreamingProfile(params: StreamingProfileParams): Promise<StreamingProfile> {
    const response = await this.request<{ data: StreamingProfile }>('/streaming_profiles', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return response.data;
  }

  async updateStreamingProfile(
    name: string,
    params: Partial<StreamingProfileParams>
  ): Promise<StreamingProfile> {
    const response = await this.request<{ data: StreamingProfile }>(
      `/streaming_profiles/${encodeURIComponent(name)}`,
      {
        method: 'PUT',
        body: JSON.stringify(params),
      }
    );
    return response.data;
  }

  async deleteStreamingProfile(name: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/streaming_profiles/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Access Mode
  // ===========================================================================

  async updateResourcesAccessModeByPrefix(
    prefix: string,
    accessMode: 'public' | 'authenticated',
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<{ updated: Resource[] }> {
    return this.request<{ updated: Resource[] }>(
      `/resources/${resourceType}/${deliveryType}/update_access_mode`,
      {
        method: 'POST',
        body: JSON.stringify({ prefix, access_mode: accessMode }),
      }
    );
  }

  async updateResourcesAccessModeByTag(
    tag: string,
    accessMode: 'public' | 'authenticated',
    resourceType: ResourceType = 'image'
  ): Promise<{ updated: Resource[] }> {
    return this.request<{ updated: Resource[] }>(
      `/resources/${resourceType}/upload/update_access_mode`,
      {
        method: 'POST',
        body: JSON.stringify({ tag, access_mode: accessMode }),
      }
    );
  }

  async updateResourcesAccessModeByIds(
    publicIds: string[],
    accessMode: 'public' | 'authenticated',
    resourceType: ResourceType = 'image',
    deliveryType: DeliveryType = 'upload'
  ): Promise<{ updated: Resource[] }> {
    return this.request<{ updated: Resource[] }>(
      `/resources/${resourceType}/${deliveryType}/update_access_mode`,
      {
        method: 'POST',
        body: JSON.stringify({ public_ids: publicIds, access_mode: accessMode }),
      }
    );
  }

  // ===========================================================================
  // Metadata Fields
  // ===========================================================================

  async listMetadataFields(): Promise<MetadataField[]> {
    const response = await this.request<{ metadata_fields: MetadataField[] }>('/metadata_fields');
    return response.metadata_fields;
  }

  async getMetadataField(fieldId: string): Promise<MetadataField> {
    return this.request<MetadataField>(`/metadata_fields/${encodeURIComponent(fieldId)}`);
  }

  async createMetadataField(params: MetadataFieldParams): Promise<MetadataField> {
    return this.request<MetadataField>('/metadata_fields', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async updateMetadataField(
    fieldId: string,
    params: Partial<MetadataFieldParams>
  ): Promise<MetadataField> {
    return this.request<MetadataField>(`/metadata_fields/${encodeURIComponent(fieldId)}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  async deleteMetadataField(fieldId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/metadata_fields/${encodeURIComponent(fieldId)}`, {
      method: 'DELETE',
    });
  }

  async updateMetadataFieldDatasource(
    fieldId: string,
    datasource: MetadataDatasource
  ): Promise<MetadataField> {
    return this.request<MetadataField>(
      `/metadata_fields/${encodeURIComponent(fieldId)}/datasource`,
      {
        method: 'PUT',
        body: JSON.stringify(datasource),
      }
    );
  }

  async deleteDatasourceEntries(fieldId: string, externalIds: string[]): Promise<MetadataField> {
    return this.request<MetadataField>(
      `/metadata_fields/${encodeURIComponent(fieldId)}/datasource`,
      {
        method: 'DELETE',
        body: JSON.stringify({ external_ids: externalIds }),
      }
    );
  }

  async restoreDatasourceEntries(fieldId: string, externalIds: string[]): Promise<MetadataField> {
    return this.request<MetadataField>(
      `/metadata_fields/${encodeURIComponent(fieldId)}/datasource_restore`,
      {
        method: 'POST',
        body: JSON.stringify({ external_ids: externalIds }),
      }
    );
  }

  async reorderMetadataFieldDatasource(
    fieldId: string,
    order: string[]
  ): Promise<MetadataField> {
    return this.request<MetadataField>(
      `/metadata_fields/${encodeURIComponent(fieldId)}/datasource/order`,
      {
        method: 'POST',
        body: JSON.stringify({ order }),
      }
    );
  }

  async reorderMetadataFields(order: string[]): Promise<MetadataField[]> {
    const response = await this.request<{ metadata_fields: MetadataField[] }>(
      '/metadata_fields/order',
      {
        method: 'PUT',
        body: JSON.stringify({ order }),
      }
    );
    return response.metadata_fields;
  }

  // ===========================================================================
  // Metadata Rules
  // ===========================================================================

  async listMetadataRules(): Promise<MetadataRule[]> {
    const response = await this.request<{ metadata_rules: MetadataRule[] }>('/metadata_rules');
    return response.metadata_rules;
  }

  async createMetadataRule(params: MetadataRuleParams): Promise<MetadataRule> {
    return this.request<MetadataRule>('/metadata_rules', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async updateMetadataRule(
    ruleId: string,
    params: Partial<MetadataRuleParams>
  ): Promise<MetadataRule> {
    return this.request<MetadataRule>(`/metadata_rules/${encodeURIComponent(ruleId)}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  async deleteMetadataRule(ruleId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/metadata_rules/${encodeURIComponent(ruleId)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Analysis
  // ===========================================================================

  async analyze(
    inputType: string,
    uri: string,
    analysisType: string
  ): Promise<AnalysisResult> {
    return this.request<AnalysisResult>(`/analysis/analyze/${inputType}`, {
      method: 'POST',
      body: JSON.stringify({ uri, analysis_type: analysisType }),
    });
  }

  // ===========================================================================
  // Publish
  // ===========================================================================

  async publishResources(
    publicIds: string[],
    resourceType: ResourceType = 'image'
  ): Promise<{ published: string[] }> {
    return this.request<{ published: string[] }>(
      `/resources/${resourceType}/publish_resources`,
      {
        method: 'POST',
        body: JSON.stringify({ public_ids: publicIds }),
      }
    );
  }

  // ===========================================================================
  // Helper Methods
  // ===========================================================================

  private buildQueryParams(params: object): string {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        if (key === 'maxResults') {
          searchParams.set('max_results', String(value));
        } else if (key === 'nextCursor') {
          searchParams.set('next_cursor', String(value));
        } else {
          searchParams.set(this.toSnakeCase(key), String(value));
        }
      }
    }
    return searchParams.toString();
  }

  private toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }

  private mapResourcesResponse(response: {
    resources: Resource[];
    next_cursor?: string;
    rate_limit_remaining?: number;
  }): PaginatedResponse<Resource> {
    return {
      items: response.resources,
      count: response.resources.length,
      hasMore: !!response.next_cursor,
      nextCursor: response.next_cursor,
      rateLimit: response.rate_limit_remaining !== undefined
        ? { remaining: response.rate_limit_remaining, reset: 0, limit: 0 }
        : undefined,
    };
  }

  private mapFoldersResponse(response: {
    folders: Folder[];
    next_cursor?: string;
  }): PaginatedResponse<Folder> {
    return {
      items: response.folders,
      count: response.folders.length,
      hasMore: !!response.next_cursor,
      nextCursor: response.next_cursor,
    };
  }

  private mapUpdateParams(updates: ResourceUpdateParams): Record<string, unknown> {
    const mapped: Record<string, unknown> = {};
    if (updates.tags) mapped.tags = updates.tags;
    if (updates.context) mapped.context = updates.context;
    if (updates.metadata) mapped.metadata = updates.metadata;
    if (updates.moderationStatus) mapped.moderation_status = updates.moderationStatus;
    if (updates.accessControl) mapped.access_control = updates.accessControl;
    if (updates.autoTagging) mapped.auto_tagging = updates.autoTagging;
    if (updates.backgroundRemoval) mapped.background_removal = updates.backgroundRemoval;
    if (updates.rawConvert) mapped.raw_convert = updates.rawConvert;
    if (updates.categorization) mapped.categorization = updates.categorization;
    if (updates.detection) mapped.detection = updates.detection;
    if (updates.ocr) mapped.ocr = updates.ocr;
    if (updates.qualityAnalysis) mapped.quality_analysis = updates.qualityAnalysis;
    if (updates.accessibilityAnalysis) mapped.accessibility_analysis = updates.accessibilityAnalysis;
    if (updates.assetFolder) mapped.asset_folder = updates.assetFolder;
    if (updates.displayName) mapped.display_name = updates.displayName;
    if (updates.uniqueDisplayName) mapped.unique_display_name = updates.uniqueDisplayName;
    return mapped;
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Cloudinary client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createCloudinaryClient(credentials: TenantCredentials): CloudinaryClient {
  return new CloudinaryClientImpl(credentials);
}
