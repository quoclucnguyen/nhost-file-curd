import { NextResponse } from 'next/server';
import { fileRepository } from '@/lib/file-repository';

/**
 * GET /api/files/tags - Get all unique tags
 */
export async function GET() {
    try {
        const tags = await fileRepository.getUniqueTags();

        return NextResponse.json({
            success: true,
            data: tags
        });
    } catch (error) {
        console.error('Error fetching tags:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch tags' },
            { status: 500 }
        );
    }
}
