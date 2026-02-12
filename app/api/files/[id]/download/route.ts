import { NextRequest, NextResponse } from 'next/server';
import { fileRepository } from '@/lib/file-repository';
import { getStorageUrl } from '@/lib/nhost';

type Params = Promise<{ id: string }>;

/**
 * GET /api/files/:id/download - Download file (redirect to storage)
 * This endpoint increments download count and redirects to the actual file
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Params }
) {
    try {
        const { id } = await params;
        const file = await fileRepository.findById(id);

        if (!file) {
            return NextResponse.json(
                { success: false, error: 'File not found' },
                { status: 404 }
            );
        }

        // Increment download count
        await fileRepository.incrementDownloadCount(id);

        // Get the presigned storage URL and redirect to it (file.file_path stores Nhost file ID)
        const storageUrl = await getStorageUrl(file.file_path);

        // Redirect to the actual file for download
        return NextResponse.redirect(storageUrl);
    } catch (error) {
        console.error('Error downloading file:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to download file' },
            { status: 500 }
        );
    }
}
