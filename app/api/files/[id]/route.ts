import { NextRequest, NextResponse } from 'next/server';
import { fileRepository } from '@/lib/file-repository';
import { deleteFromNhost, getStorageUrl } from '@/lib/nhost';

type Params = Promise<{ id: string }>;

/**
 * GET /api/files/:id - Get a single file by ID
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

        return NextResponse.json({
            success: true,
            data: {
                ...file,
                url: getStorageUrl(file.file_path),
            }
        });
    } catch (error) {
        console.error('Error fetching file:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch file' },
            { status: 500 }
        );
    }
}

/**
 * PATCH /api/files/:id - Update file metadata
 * Body: { original_name?, description?, tags[]?, is_public? }
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Params }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Validate that at least one field is provided
        const updatableFields = ['original_name', 'description', 'tags', 'is_public'];
        const hasValidField = Object.keys(body).some(key => updatableFields.includes(key));

        if (!hasValidField) {
            return NextResponse.json(
                { success: false, error: 'No valid fields to update' },
                { status: 400 }
            );
        }

        const updatedFile = await fileRepository.update(id, body);

        if (!updatedFile) {
            return NextResponse.json(
                { success: false, error: 'File not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                ...updatedFile,
                url: getStorageUrl(updatedFile.file_path),
            }
        });
    } catch (error) {
        console.error('Error updating file:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update file' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/files/:id - Delete a file
 */
export async function DELETE(
    request: NextRequest,
    { params }: { params: Params }
) {
    try {
        const { id } = await params;

        // Get file record first
        const file = await fileRepository.findById(id);

        if (!file) {
            return NextResponse.json(
                { success: false, error: 'File not found' },
                { status: 404 }
            );
        }

        // Delete from Nhost Storage
        const { error: storageError } = await deleteFromNhost(file.file_path);

        if (storageError) {
            console.error('Nhost delete error:', storageError);
            // Continue to delete from DB even if storage delete fails
        }

        // Delete from database
        const deleted = await fileRepository.delete(id);

        if (!deleted) {
            return NextResponse.json(
                { success: false, error: 'Failed to delete file record' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'File deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting file:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete file' },
            { status: 500 }
        );
    }
}
