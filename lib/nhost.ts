import { createClient } from '@nhost/nhost-js';
import type { NhostClient } from '@nhost/nhost-js';

const nhostSubdomain = process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN;
const nhostRegion = process.env.NEXT_PUBLIC_NHOST_REGION;

if (!nhostSubdomain || !nhostRegion) {
    console.warn('Nhost credentials not configured. Set NEXT_PUBLIC_NHOST_SUBDOMAIN and NEXT_PUBLIC_NHOST_REGION');
}

export const nhost: NhostClient = createClient({
    subdomain: nhostSubdomain || '',
    region: nhostRegion || 'ap-southeast-1',
});

// Get Nhost storage URL
function getNhostStorageUrl(): string {
    const subdomain = nhostSubdomain || '';
    const region = nhostRegion || 'ap-southeast-1';
    return `https://${subdomain}.storage.${region}.nhost.run`;
}

// Helper function to get storage URL (uses presigned URL for security)
export async function getStorageUrl(fileId: string): Promise<string> {
    const adminSecret = process.env.NHOST_ADMIN_SECRET;
    const storageBaseUrl = getNhostStorageUrl();
    const url = `${storageBaseUrl}/v1/files/${fileId}/presignedurl`;

    const headers: HeadersInit = {};
    if (adminSecret && adminSecret !== 'HASURA_GRAPHQL_ADMIN_SECRET') {
        headers['X-Hasura-Admin-Secret'] = adminSecret;
    }

    const response = await fetch(url, {
        method: 'GET',
        headers,
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => 'unknown error');
        throw new Error(`Failed to get presigned URL: status ${response.status} - ${errorText}`);
    }

    const responseData = await response.json().catch(() => null);
    const presignedUrl = responseData?.url;

    if (!presignedUrl) {
        throw new Error('Failed to get presigned URL: missing url in response');
    }

    return presignedUrl;
}

// Helper to extract file info from path
export function extractFileInfo(filePath: string) {
    const parts = filePath.split('/');
    const fileName = parts[parts.length - 1];
    const extension = fileName.includes('.') ? fileName.split('.').pop() : '';
    return { fileName, extension };
}

// Helper function to upload file to Nhost storage (server-side)
export async function uploadToNhost(file: File | Blob): Promise<{ error: Error | null; data?: { id: string; name: string } }> {
    try {
        const adminSecret = process.env.NHOST_ADMIN_SECRET;
        const subdomain = process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN;
        const region = process.env.NEXT_PUBLIC_NHOST_REGION;

        if (!adminSecret || adminSecret === 'HASURA_GRAPHQL_ADMIN_SECRET') {
            return { error: new Error('NHOST_ADMIN_SECRET is not configured. Please set the actual admin secret from your Nhost project.') };
        }

        if (!subdomain || !region) {
            return { error: new Error('Nhost configuration is missing') };
        }

        // Use FormData for multipart upload
        const formData = new FormData();
        formData.append('file[]', file);

        const url = `https://${subdomain}.storage.${region}.nhost.run/v1/files`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'X-Hasura-Admin-Secret': adminSecret,
            },
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Nhost upload error response:', errorText);
            return { error: new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`) };
        }

        // Nhost upload response can vary by version:
        // - Array of files
        // - Object with processedFiles / ProcessedFiles
        const responseData = await response.json();
        console.log('Nhost upload response:', JSON.stringify(responseData, null, 2));

        type UploadedFile = { id?: string; name?: string };

        const files: UploadedFile[] = Array.isArray(responseData)
            ? responseData
            : Array.isArray(responseData?.processedFiles)
                ? responseData.processedFiles
                : Array.isArray(responseData?.ProcessedFiles)
                    ? responseData.ProcessedFiles
                    : [];

        const firstFile = files[0];
        if (!firstFile?.id || !firstFile?.name) {
            return { error: new Error('Invalid upload response from Nhost: missing file id/name') };
        }

        // Return the first file's id and name
        return { error: null, data: { id: firstFile.id, name: firstFile.name } };
    } catch (error) {
        return { error: error as Error };
    }
}

// Helper function to delete file from Nhost storage
export async function deleteFromNhost(fileId: string): Promise<{ error: Error | null }> {
    try {
        const adminSecret = process.env.NHOST_ADMIN_SECRET;
        const baseUrl = getNhostStorageUrl();
        const url = `${baseUrl}/v1/files/${fileId}`;

        const response = await fetch(url, {
            method: 'DELETE',
            headers: adminSecret && adminSecret !== 'HASURA_GRAPHQL_ADMIN_SECRET'
                ? { 'X-Hasura-Admin-Secret': adminSecret }
                : {},
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            return { error: new Error(errorData.message || 'Delete failed') };
        }

        return { error: null };
    } catch (error) {
        return { error: error as Error };
    }
}
