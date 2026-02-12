import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set');
}

export const sql = neon(process.env.DATABASE_URL);

// File metadata type
export interface File {
    id: string;
    file_name: string;
    original_name: string;
    file_path: string;
    file_size: number;
    mime_type: string;
    description: string | null;
    tags: string[] | null;
    uploaded_by: string | null;
    is_public: boolean;
    download_count: number;
    created_at: Date;
    updated_at: Date;
}

// Input types for CRUD operations
export interface CreateFileInput {
    file_name: string;
    original_name: string;
    file_path: string;
    file_size: number;
    mime_type: string;
    description?: string;
    tags?: string[];
    uploaded_by?: string;
    is_public?: boolean;
}

export interface UpdateFileInput {
    original_name?: string;
    description?: string;
    tags?: string[];
    is_public?: boolean;
}

export interface FileFilters {
    search?: string;
    mime_type?: string;
    tags?: string[];
    uploaded_by?: string;
    is_public?: boolean;
    limit?: number;
    offset?: number;
}
