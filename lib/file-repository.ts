import { sql, File, CreateFileInput, UpdateFileInput, FileFilters } from './db';

export class FileRepository {
    /**
     * Create a new file record
     */
    async create(input: CreateFileInput): Promise<File> {
        const result = await sql`
            INSERT INTO files (
                file_name, original_name, file_path, file_size, mime_type,
                description, tags, uploaded_by, is_public
            ) VALUES (
                ${input.file_name}, ${input.original_name}, ${input.file_path},
                ${input.file_size}, ${input.mime_type}, ${input.description || null},
                ${input.tags || []}, ${input.uploaded_by || null}, ${input.is_public ?? false}
            )
            RETURNING *
        `;
        return result[0] as File;
    }

    /**
     * Get file by ID
     */
    async findById(id: string): Promise<File | null> {
        const result = await sql`
            SELECT * FROM files WHERE id = ${id}
        `;
        return result[0] as File || null;
    }

    /**
     * Get all files with optional filters
     */
    async findAll(filters: FileFilters = {}): Promise<{ files: File[]; total: number }> {
        const {
            search,
            mime_type,
            tags,
            uploaded_by,
            is_public,
            limit = 50,
            offset = 0
        } = filters;

        // Use tagged template for dynamic queries
        const conditions: string[] = [];

        if (search) {
            conditions.push(`(original_name ILIKE ${'%' + search + '%'} OR description ILIKE ${'%' + search + '%'})`);
        }

        if (mime_type) {
            conditions.push(`mime_type LIKE ${mime_type + '%'}`);
        }

        if (uploaded_by) {
            conditions.push(`uploaded_by = ${uploaded_by}`);
        }

        if (is_public !== undefined) {
            conditions.push(`is_public = ${is_public}`);
        }

        if (tags && tags.length > 0) {
            // Check if any tag matches
            for (const tag of tags) {
                conditions.push(`${tag} = ANY(tags)`);
                break; // Only need one for OR logic, we use AND for now
            }
        }

        const whereClause = conditions.length > 0
            ? sql`WHERE ${sql.unsafe(conditions.join(' AND '))}`
            : sql``;

        // Get total count
        const countResult = await sql`
            SELECT COUNT(*) as count FROM files ${whereClause}
        `;
        const total = parseInt(countResult[0].count);

        // Get files with pagination
        const filesResult = await sql`
            SELECT * FROM files
            ${whereClause}
            ORDER BY created_at DESC
            LIMIT ${limit} OFFSET ${offset}
        `;

        return {
            files: filesResult as File[],
            total
        };
    }

    /**
     * Update file record
     */
    async update(id: string, input: UpdateFileInput): Promise<File | null> {
        const updates: string[] = [];

        Object.entries(input).forEach(([key, value]) => {
            if (value !== undefined) {
                updates.push(`${key} = ${value}`);
            }
        });

        if (updates.length === 0) {
            return this.findById(id);
        }

        const setClause = sql.unsafe(updates.join(', '));

        const result = await sql`
            UPDATE files
            SET ${setClause}
            WHERE id = ${id}
            RETURNING *
        `;

        return result[0] as File || null;
    }

    /**
     * Delete file record
     */
    async delete(id: string): Promise<boolean> {
        const result = await sql`
            DELETE FROM files WHERE id = ${id} RETURNING id
        `;
        return result.length > 0;
    }

    /**
     * Increment download count
     */
    async incrementDownloadCount(id: string): Promise<void> {
        await sql`
            UPDATE files SET download_count = download_count + 1
            WHERE id = ${id}
        `;
    }

    /**
     * Get unique tags
     */
    async getUniqueTags(): Promise<string[]> {
        const result = await sql`
            SELECT DISTINCT unnest(tags) as tag FROM files
            WHERE tags IS NOT NULL AND array_length(tags, 1) > 0
            ORDER BY tag
        `;
        return result.map(r => r.tag);
    }

    /**
     * Get storage stats
     */
    async getStats(): Promise<{
        totalFiles: number;
        totalSize: number;
        byMimeType: Record<string, number>;
    }> {
        const result = await sql`
            SELECT
                COUNT(*) as total_files,
                SUM(file_size) as total_size,
                mime_type
            FROM files
            GROUP BY mime_type
        `;

        const stats = {
            totalFiles: 0,
            totalSize: 0,
            byMimeType: {} as Record<string, number>
        };

        result.forEach(row => {
            stats.totalFiles += parseInt(row.total_files);
            stats.totalSize += parseInt(row.total_size || 0);
            stats.byMimeType[row.mime_type] = parseInt(row.total_files);
        });

        return stats;
    }
}

export const fileRepository = new FileRepository();
