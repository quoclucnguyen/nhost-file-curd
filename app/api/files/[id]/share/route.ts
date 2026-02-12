import { NextRequest, NextResponse } from 'next/server';
import { fileRepository } from '@/lib/file-repository';

type Params = Promise<{ id: string }>;

/**
 * GET /api/files/:id/share - Get shareable link information
 * Returns the public download URL for sharing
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

        // Check if file is public
        if (!file.is_public) {
            return NextResponse.json(
                { success: false, error: 'File is not public. Make it public first to share.' },
                { status: 403 }
            );
        }

        // Generate shareable URL
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        const shareUrl = `${baseUrl}/api/files/${id}/download`;

        return NextResponse.json({
            success: true,
            data: {
                shareUrl,
                fileName: file.original_name,
                fileSize: file.file_size,
                mimeType: file.mime_type,
            }
        });
    } catch (error) {
        console.error('Error getting share link:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to get share link' },
            { status: 500 }
        );
    }
}
