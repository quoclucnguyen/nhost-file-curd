import { NextResponse } from 'next/server';
import { fileRepository } from '@/lib/file-repository';

/**
 * GET /api/files/stats - Get storage statistics
 */
export async function GET() {
    try {
        const stats = await fileRepository.getStats();

        return NextResponse.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch statistics' },
            { status: 500 }
        );
    }
}
