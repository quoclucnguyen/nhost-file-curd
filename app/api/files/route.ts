import { NextRequest, NextResponse } from 'next/server';
import { fileRepository } from '@/lib/file-repository';
import { uploadToNhost, getStorageUrl } from '@/lib/nhost';

/**
 * GET /api/files - List all files with optional filters
 * Query params: search, mime_type, tags, is_public, limit, offset
 */
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;

        const filters = {
            search: searchParams.get('search') || undefined,
            mime_type: searchParams.get('mime_type') || undefined,
            tags: searchParams.get('tags')?.split(',').filter(Boolean),
            is_public: searchParams.get('is_public') === 'true' ? true :
                       searchParams.get('is_public') === 'false' ? false : undefined,
            limit: parseInt(searchParams.get('limit') || '50'),
            offset: parseInt(searchParams.get('offset') || '0'),
        };

        const result = await fileRepository.findAll(filters);

        return NextResponse.json({
            success: true,
            data: result.files,
            meta: {
                total: result.total,
                limit: filters.limit,
                offset: filters.offset,
            }
        });
    } catch (error) {
        console.error('Error fetching files:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch files' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/files - Upload a new file
 * Body: { file: File, description?, tags[]?, is_public? }
 */
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const description = formData.get('description') as string | null;
        const tags = formData.get('tags') as string | null;
        const isPublic = formData.get('is_public') === 'true';
        const uploadedBy = formData.get('uploaded_by') as string | null;

        if (!file) {
            return NextResponse.json(
                { success: false, error: 'No file provided' },
                { status: 400 }
            );
        }

        // Validate file size (max 50MB)
        const MAX_SIZE = 50 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
            return NextResponse.json(
                { success: false, error: 'File size exceeds 50MB limit' },
                { status: 400 }
            );
        }

        // Upload to Nhost Storage
        const { error, data } = await uploadToNhost(file);

        if (error || !data) {
            console.error('Nhost upload error:', error);
            return NextResponse.json(
                { success: false, error: 'Failed to upload file to storage' },
                { status: 500 }
            );
        }

        // Save metadata to database - use Nhost's returned file ID and name
        const fileRecord = await fileRepository.create({
            file_name: data.name,          // Use Nhost's original filename
            original_name: file.name,
            file_path: data.id,              // Store Nhost file ID (used for presigned URL)
            file_size: file.size,
            mime_type: file.type,
            description: description || undefined,
            tags: tags ? tags.split(',').map(t => t.trim()) : undefined,
            uploaded_by: uploadedBy || undefined,
            is_public: isPublic,
        });

        // Get presigned URL for immediate access (best-effort)
        // Do not fail upload if URL generation is not authorized or temporarily unavailable.
        let presignedUrl: string | null = null;
        try {
            presignedUrl = await getStorageUrl(data.id);
        } catch (urlError) {
            console.error('Failed to generate presigned URL after upload:', urlError);
        }

        return NextResponse.json({
            success: true,
            data: {
                ...fileRecord,
                url: presignedUrl,
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Error uploading file:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to upload file' },
            { status: 500 }
        );
    }
}
