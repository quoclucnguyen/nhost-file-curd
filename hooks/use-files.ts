'use client';

import { useState, useCallback, useEffect } from 'react';

export interface FileRecord {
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
    created_at: string;
    updated_at: string;
    url?: string;
}

export interface FileFilters {
    search?: string;
    mime_type?: string;
    tags?: string[];
    is_public?: boolean;
    limit?: number;
    offset?: number;
}

export interface UseFilesResult {
    files: FileRecord[];
    loading: boolean;
    error: string | null;
    total: number;
    fetchFiles: (filters?: FileFilters) => Promise<void>;
    uploadFile: (file: globalThis.File, options?: UploadOptions) => Promise<FileRecord | null>;
    updateFile: (id: string, data: Partial<FileRecord>) => Promise<boolean>;
    deleteFile: (id: string) => Promise<boolean>;
    refresh: () => Promise<void>;
}

export interface UploadOptions {
    description?: string;
    tags?: string[];
    is_public?: boolean;
    uploaded_by?: string;
}

export function useFiles(initialFilters?: FileFilters): UseFilesResult {
    const [files, setFiles] = useState<FileRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [total, setTotal] = useState(0);
    const [currentFilters, setCurrentFilters] = useState<FileFilters>(initialFilters || {});

    const fetchFiles = useCallback(async (filters?: FileFilters) => {
        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            const queryFilters = filters || currentFilters;

            if (queryFilters.search) params.append('search', queryFilters.search);
            if (queryFilters.mime_type) params.append('mime_type', queryFilters.mime_type);
            if (queryFilters.tags?.length) params.append('tags', queryFilters.tags.join(','));
            if (queryFilters.is_public !== undefined) params.append('is_public', String(queryFilters.is_public));
            if (queryFilters.limit) params.append('limit', String(queryFilters.limit));
            if (queryFilters.offset) params.append('offset', String(queryFilters.offset));

            const response = await fetch(`/api/files?${params.toString()}`);
            const result = await response.json();

            if (result.success) {
                setFiles(result.data);
                setTotal(result.meta?.total || 0);
                if (filters) setCurrentFilters(filters);
            } else {
                setError(result.error || 'Failed to fetch files');
            }
        } catch (err) {
            setError('Network error while fetching files');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [currentFilters]);

    const uploadFile = useCallback(async (file: globalThis.File, options?: UploadOptions): Promise<FileRecord | null> => {
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('file', file as Blob);
            if (options?.description) formData.append('description', options.description);
            if (options?.tags) formData.append('tags', options.tags.join(','));
            if (options?.is_public !== undefined) formData.append('is_public', String(options.is_public));
            if (options?.uploaded_by) formData.append('uploaded_by', options.uploaded_by);

            const response = await fetch('/api/files', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.success) {
                await fetchFiles(); // Refresh list
                return result.data;
            } else {
                setError(result.error || 'Failed to upload file');
                return null;
            }
        } catch (err) {
            setError('Network error while uploading file');
            console.error(err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [fetchFiles]);

    const updateFile = useCallback(async (id: string, data: Partial<FileRecord>): Promise<boolean> => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/files/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (result.success) {
                setFiles(prev => prev.map(f => f.id === id ? result.data : f));
                return true;
            } else {
                setError(result.error || 'Failed to update file');
                return false;
            }
        } catch (err) {
            setError('Network error while updating file');
            console.error(err);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const deleteFile = useCallback(async (id: string): Promise<boolean> => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/files/${id}`, {
                method: 'DELETE',
            });

            const result = await response.json();

            if (result.success) {
                setFiles(prev => prev.filter(f => f.id !== id));
                setTotal(prev => prev - 1);
                return true;
            } else {
                setError(result.error || 'Failed to delete file');
                return false;
            }
        } catch (err) {
            setError('Network error while deleting file');
            console.error(err);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const refresh = useCallback(async () => {
        await fetchFiles();
    }, [fetchFiles]);

    useEffect(() => {
        fetchFiles();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return {
        files,
        loading,
        error,
        total,
        fetchFiles,
        uploadFile,
        updateFile,
        deleteFile,
        refresh,
    };
}
