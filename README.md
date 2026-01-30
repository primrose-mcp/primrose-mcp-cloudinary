# Cloudinary MCP Server

A Model Context Protocol (MCP) server that enables AI assistants to interact with Cloudinary. Manage media assets, transformations, folders, presets, and streaming for your digital asset management needs.

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-6366f1)](https://primrose.dev/mcp/cloudinary)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**[View on Primrose](https://primrose.dev/mcp/cloudinary)** | **[Documentation](https://primrose.dev/docs)**

---

## Features

- **Admin** - Account usage, ping, and administrative operations
- **Folders** - Create and manage folder structures
- **Metadata** - Configure structured metadata fields
- **Presets** - Manage upload presets
- **Resources** - Upload, list, and manage images, videos, and raw files
- **Search** - Advanced search with Cloudinary's search API
- **Streaming** - Manage streaming profiles and live streams
- **Transformations** - Create and manage named transformations

## Quick Start

### Using Primrose SDK (Recommended)

The fastest way to get started is with the [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk), which handles authentication and provides tool definitions formatted for your LLM provider.

```bash
npm install primrose-mcp
```

```typescript
import { Primrose } from 'primrose-mcp';

const primrose = new Primrose({
  apiKey: 'prm_xxxxx',
  provider: 'anthropic', // or 'openai', 'google', 'amazon', etc.
});

// List available Cloudinary tools
const tools = await primrose.listTools({ mcpServer: 'cloudinary' });

// Call a tool
const result = await primrose.callTool('cloudinary_list_resources', {
  resourceType: 'image',
  maxResults: 20
});
```

[Get your Primrose API key](https://primrose.dev) to start building.

### Manual Installation

If you prefer to self-host, you can deploy this MCP server directly to Cloudflare Workers.

```bash
git clone https://github.com/primrose-mcp/primrose-mcp-cloudinary.git
cd primrose-mcp-cloudinary
bun install
bun run deploy
```

## Configuration

This server uses a multi-tenant architecture where credentials are passed via request headers.

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Cloudinary-Cloud-Name` | Your Cloudinary cloud name |
| `X-Cloudinary-API-Key` | Your Cloudinary API key |
| `X-Cloudinary-API-Secret` | Your Cloudinary API secret |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Cloudinary-Base-URL` | Override for EU/AP regions |

### Getting Credentials

1. Log in to your [Cloudinary Console](https://cloudinary.com/console)
2. Find your Cloud Name, API Key, and API Secret on the Dashboard
3. For enhanced security, create a dedicated API key with specific permissions

## Available Tools

### Resources
- `cloudinary_list_resources` - List images, videos, or raw files
- `cloudinary_list_resources_by_tag` - List resources by tag
- `cloudinary_get_resource` - Get resource details
- `cloudinary_upload_resource` - Upload a new resource
- `cloudinary_update_resource` - Update resource metadata
- `cloudinary_delete_resource` - Delete a resource
- `cloudinary_rename_resource` - Rename a resource

### Search
- `cloudinary_search` - Advanced search with expressions
- `cloudinary_search_folders` - Search for folders

### Folders
- `cloudinary_list_folders` - List root folders
- `cloudinary_list_subfolders` - List subfolders
- `cloudinary_create_folder` - Create a folder
- `cloudinary_delete_folder` - Delete a folder

### Transformations
- `cloudinary_list_transformations` - List named transformations
- `cloudinary_get_transformation` - Get transformation details
- `cloudinary_create_transformation` - Create a transformation
- `cloudinary_delete_transformation` - Delete a transformation

### Presets
- `cloudinary_list_upload_presets` - List upload presets
- `cloudinary_get_upload_preset` - Get preset details
- `cloudinary_create_upload_preset` - Create a preset
- `cloudinary_delete_upload_preset` - Delete a preset

### Metadata
- `cloudinary_list_metadata_fields` - List metadata fields
- `cloudinary_create_metadata_field` - Create a field
- `cloudinary_update_metadata_field` - Update a field
- `cloudinary_delete_metadata_field` - Delete a field

### Admin
- `cloudinary_usage` - Get account usage statistics
- `cloudinary_ping` - Test API connectivity

### Streaming
- `cloudinary_list_streaming_profiles` - List profiles
- `cloudinary_get_streaming_profile` - Get profile details

## Development

```bash
bun run dev
bun run typecheck
bun run lint
bun run inspector
```

## Related Resources

- [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk)
- [Cloudinary API Documentation](https://cloudinary.com/documentation/admin_api)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT License - see [LICENSE](LICENSE) for details.
