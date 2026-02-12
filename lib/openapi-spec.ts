/**
 * OpenAPI 3.1.0 Specification for Dashboard App API
 *
 * This file defines the complete API documentation for the file management system.
 * It is used to generate Swagger UI documentation at /api-docs
 */

import type { OpenAPISpec } from '@/lib/openapi-types';

export const openapiSpec: OpenAPISpec = {
    openapi: '3.1.0',
    info: {
        title: 'Dashboard App API',
        version: '1.0.0',
        description: `API for managing files in the Dashboard App.

This API provides endpoints for:
- Uploading and downloading files
- Managing file metadata
- Searching and filtering files
- Getting storage statistics

**Authentication:**
Currently, the API does not require authentication. In production, implement authentication using API keys or OAuth tokens.

**File Upload:**
Use the POST /api/files endpoint to upload files. The maximum file size is 50MB.

**Rate Limiting:**
Currently not enforced. Consider implementing rate limiting for production use.`,
        contact: {
            name: 'API Support',
            email: 'support@example.com',
        },
        license: {
            name: 'MIT',
        },
    },
    servers: [
        {
            url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
            description: 'Development server',
        },
    ],
    paths: {
        '/api/files': {
            get: {
                tags: ['Files'],
                summary: 'List all files',
                description: 'Retrieve a paginated list of files with optional filtering by search term, MIME type, tags, and visibility.',
                operationId: 'listFiles',
                parameters: [
                    {
                        name: 'search',
                        in: 'query',
                        description: 'Search in file name and description',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'mime_type',
                        in: 'query',
                        description: 'Filter by MIME type prefix (e.g., "image/", "application/pdf")',
                        schema: { type: 'string' },
                    },
                    {
                        name: 'tags',
                        in: 'query',
                        description: 'Comma-separated list of tags to filter by',
                        schema: { type: 'string' },
                        example: 'document,important',
                    },
                    {
                        name: 'is_public',
                        in: 'query',
                        description: 'Filter by visibility (true/false)',
                        schema: { type: 'boolean' },
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        description: 'Maximum number of results to return',
                        schema: { type: 'integer', default: 50, minimum: 1, maximum: 100 },
                    },
                    {
                        name: 'offset',
                        in: 'query',
                        description: 'Number of results to skip for pagination',
                        schema: { type: 'integer', default: 0, minimum: 0 },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Successfully retrieved file list',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/FileListResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
            post: {
                tags: ['Files'],
                summary: 'Upload a new file',
                description: 'Upload a file to the server and store its metadata. Maximum file size is 50MB.',
                operationId: 'uploadFile',
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                $ref: '#/components/schemas/UploadFileRequest',
                            },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'File uploaded successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/FileResponse',
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Bad request (no file provided or file too large)',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/files/{id}': {
            get: {
                tags: ['Files'],
                summary: 'Get a file by ID',
                description: 'Retrieve detailed information about a specific file, including a download URL. Also increments the download count.',
                operationId: 'getFile',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'File ID (UUID)',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Successfully retrieved file',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/FileResponse',
                                },
                            },
                        },
                    },
                    '404': {
                        description: 'File not found',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
            patch: {
                tags: ['Files'],
                summary: 'Update file metadata',
                description: 'Update metadata fields for an existing file. Only provided fields will be updated.',
                operationId: 'updateFile',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'File ID (UUID)',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/UpdateFileRequest',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'File updated successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/FileResponse',
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Bad request (no valid fields to update)',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '404': {
                        description: 'File not found',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
            delete: {
                tags: ['Files'],
                summary: 'Delete a file',
                description: 'Delete a file from both storage and the database. This action cannot be undone.',
                operationId: 'deleteFile',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'File ID (UUID)',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'File deleted successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/DeleteResponse',
                                },
                            },
                        },
                    },
                    '404': {
                        description: 'File not found',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/files/{id}/download': {
            get: {
                tags: ['Files'],
                summary: 'Download a file',
                description: 'Get a file by ID and redirect to its storage URL. The download count is incremented.',
                operationId: 'downloadFile',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'File ID (UUID)',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '302': {
                        description: 'Redirect to the actual file storage URL',
                        headers: {
                            Location: {
                                description: 'The URL to download the file from',
                                schema: { type: 'string' },
                            },
                        },
                    },
                    '404': {
                        description: 'File not found',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/files/{id}/share': {
            get: {
                tags: ['Files'],
                summary: 'Get shareable link',
                description: 'Get a shareable download link for a public file. Returns an error if the file is not public.',
                operationId: 'getShareLink',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'File ID (UUID)',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Successfully retrieved share link',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ShareLinkResponse',
                                },
                            },
                        },
                    },
                    '403': {
                        description: 'File is not public',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '404': {
                        description: 'File not found',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/files/stats': {
            get: {
                tags: ['Files'],
                summary: 'Get storage statistics',
                description: 'Retrieve aggregate statistics about stored files, including total count, size, and breakdown by MIME type.',
                operationId: 'getStats',
                responses: {
                    '200': {
                        description: 'Successfully retrieved statistics',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/StatsResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/files/tags': {
            get: {
                tags: ['Files'],
                summary: 'Get all unique tags',
                description: 'Retrieve a list of all unique tags used across all files, sorted alphabetically.',
                operationId: 'getTags',
                responses: {
                    '200': {
                        description: 'Successfully retrieved tags',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/TagsResponse',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/ErrorResponse',
                                },
                            },
                        },
                    },
                },
            },
        },
    },
    components: {
        schemas: {
            File: {
                type: 'object',
                description: 'File metadata record',
                properties: {
                    id: {
                        type: 'string',
                        format: 'uuid',
                        description: 'Unique file identifier',
                    },
                    file_name: {
                        type: 'string',
                        description: 'Storage file name',
                    },
                    original_name: {
                        type: 'string',
                        description: 'Original uploaded file name',
                    },
                    file_path: {
                        type: 'string',
                        description: 'Storage path or file ID',
                    },
                    file_size: {
                        type: 'integer',
                        description: 'File size in bytes',
                    },
                    mime_type: {
                        type: 'string',
                        description: 'MIME type of the file',
                        example: 'image/png',
                    },
                    description: {
                        type: 'string',
                        nullable: true,
                        description: 'Optional file description',
                    },
                    tags: {
                        type: 'array',
                        items: { type: 'string' },
                        nullable: true,
                        description: 'List of tags associated with the file',
                    },
                    uploaded_by: {
                        type: 'string',
                        nullable: true,
                        description: 'User who uploaded the file',
                    },
                    is_public: {
                        type: 'boolean',
                        description: 'Whether the file is publicly accessible',
                    },
                    download_count: {
                        type: 'integer',
                        description: 'Number of times the file has been downloaded',
                    },
                    created_at: {
                        type: 'string',
                        format: 'date-time',
                        description: 'File creation timestamp',
                    },
                    updated_at: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Last update timestamp',
                    },
                },
                required: [
                    'id',
                    'file_name',
                    'original_name',
                    'file_path',
                    'file_size',
                    'mime_type',
                    'is_public',
                    'download_count',
                    'created_at',
                    'updated_at',
                ],
            },
            UploadFileRequest: {
                type: 'object',
                required: ['file'],
                properties: {
                    file: {
                        type: 'string',
                        format: 'binary',
                        description: 'The file to upload (max 50MB)',
                    },
                    description: {
                        type: 'string',
                        description: 'Optional file description',
                    },
                    tags: {
                        type: 'string',
                        description: 'Comma-separated list of tags',
                        example: 'document,important,report',
                    },
                    is_public: {
                        type: 'boolean',
                        description: 'Whether the file should be publicly accessible',
                        default: false,
                    },
                    uploaded_by: {
                        type: 'string',
                        description: 'Identifier of the user uploading the file',
                    },
                },
            },
            UpdateFileRequest: {
                type: 'object',
                description: 'At least one field must be provided',
                properties: {
                    original_name: {
                        type: 'string',
                        description: 'New file name',
                    },
                    description: {
                        type: 'string',
                        description: 'New description',
                    },
                    tags: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'New list of tags',
                    },
                    is_public: {
                        type: 'boolean',
                        description: 'New visibility status',
                    },
                },
            },
            ErrorResponse: {
                type: 'object',
                properties: {
                    success: {
                        type: 'boolean',
                        example: false,
                    },
                    error: {
                        type: 'string',
                        description: 'Error message describing what went wrong',
                    },
                },
                required: ['success', 'error'],
            },
            SuccessResponse: {
                type: 'object',
                properties: {
                    success: {
                        type: 'boolean',
                        example: true,
                    },
                },
                required: ['success'],
            },
            FileResponse: {
                allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                        type: 'object',
                        properties: {
                            data: {
                                allOf: [
                                    { $ref: '#/components/schemas/File' },
                                    {
                                        type: 'object',
                                        properties: {
                                            url: {
                                                type: 'string',
                                                nullable: true,
                                                description: 'Presigned URL for file access',
                                            },
                                        },
                                    },
                                ],
                            },
                        },
                    },
                ],
            },
            FileListResponse: {
                allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                        type: 'object',
                        properties: {
                            data: {
                                type: 'array',
                                items: { $ref: '#/components/schemas/File' },
                            },
                            meta: {
                                type: 'object',
                                properties: {
                                    total: {
                                        type: 'integer',
                                        description: 'Total number of files matching the query',
                                    },
                                    limit: {
                                        type: 'integer',
                                        description: 'Maximum results per page',
                                    },
                                    offset: {
                                        type: 'integer',
                                        description: 'Number of results skipped',
                                    },
                                },
                                required: ['total', 'limit', 'offset'],
                            },
                        },
                    },
                ],
            },
            DeleteResponse: {
                allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                        type: 'object',
                        properties: {
                            message: {
                                type: 'string',
                                example: 'File deleted successfully',
                            },
                        },
                    },
                ],
            },
            ShareLinkResponse: {
                allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                        type: 'object',
                        properties: {
                            data: {
                                type: 'object',
                                properties: {
                                    shareUrl: {
                                        type: 'string',
                                        description: 'Public download URL',
                                    },
                                    fileName: {
                                        type: 'string',
                                        description: 'Name of the shared file',
                                    },
                                    fileSize: {
                                        type: 'integer',
                                        description: 'Size in bytes',
                                    },
                                    mimeType: {
                                        type: 'string',
                                        description: 'MIME type',
                                    },
                                },
                                required: ['shareUrl', 'fileName', 'fileSize', 'mimeType'],
                            },
                        },
                    },
                ],
            },
            StatsResponse: {
                allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                        type: 'object',
                        properties: {
                            data: {
                                type: 'object',
                                properties: {
                                    totalFiles: {
                                        type: 'integer',
                                        description: 'Total number of files',
                                    },
                                    totalSize: {
                                        type: 'integer',
                                        description: 'Total storage used in bytes',
                                    },
                                    byMimeType: {
                                        type: 'object',
                                        description: 'File count grouped by MIME type',
                                        additionalProperties: { type: 'integer' },
                                    },
                                },
                                required: ['totalFiles', 'totalSize', 'byMimeType'],
                            },
                        },
                    },
                ],
            },
            TagsResponse: {
                allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                        type: 'object',
                        properties: {
                            data: {
                                type: 'array',
                                items: { type: 'string' },
                                description: 'List of unique tags, sorted alphabetically',
                            },
                        },
                    },
                ],
            },
        },
    },
    tags: [
        {
            name: 'Files',
            description: 'File management operations',
        },
    ],
};

// Export a function to get the spec with dynamic server URL
export function getOpenApiSpec(serverUrl?: string): OpenAPISpec {
    if (serverUrl) {
        return {
            ...openapiSpec,
            servers: [
                {
                    url: serverUrl,
                    description: 'API Server',
                },
            ],
        };
    }
    return openapiSpec;
}
