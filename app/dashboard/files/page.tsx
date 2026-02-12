'use client';

import { useState, useEffect } from 'react';
import { useFiles } from '@/hooks/use-files';
import { FileTable } from '@/components/files/file-table';
import { FileFilters } from '@/components/files/file-filters';
import { UploadDialog } from '@/components/files/upload-dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, HardDrive, FileIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface StorageStats {
    totalFiles: number;
    totalSize: number;
    byMimeType: Record<string, number>;
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export default function FilesPage() {
    const { files, loading, error, total, uploadFile, deleteFile, fetchFiles } = useFiles({
        limit: 50,
    });
    const [stats, setStats] = useState<StorageStats | null>(null);
    const [tags, setTags] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        // Fetch tags
        fetch('/api/files/tags')
            .then(res => res.json())
            .then(result => {
                if (result.success) setTags(result.data);
            })
            .catch(console.error);

        // Fetch stats
        fetch('/api/files/stats')
            .then(res => res.json())
            .then(result => {
                if (result.success) setStats(result.data);
            })
            .catch(console.error);
    }, []);

    const handleUpload = async (file: File, options: { tags?: string[]; isPublic?: boolean }) => {
        setUploading(true);
        try {
            await uploadFile(file, options);
            // Refresh stats after upload
            const statsRes = await fetch('/api/files/stats');
            const statsResult = await statsRes.json();
            if (statsResult.success) setStats(statsResult.data);
            // Refresh tags
            const tagsRes = await fetch('/api/files/tags');
            const tagsResult = await tagsRes.json();
            if (tagsResult.success) setTags(tagsResult.data);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this file?')) return;
        await deleteFile(id);
        // Refresh stats after delete
        const statsRes = await fetch('/api/files/stats');
        const statsResult = await statsRes.json();
        if (statsResult.success) setStats(statsResult.data);
    };

    const handleToggleVisibility = async (id: string, isPublic: boolean) => {
        const response = await fetch(`/api/files/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_public: isPublic }),
        });
        if (response.ok) {
            fetchFiles();
        }
    };

    const handleFilterChange = (filters: { search?: string; tag?: string }) => {
        // Use fetchFiles with new filters instead of reloading
        fetchFiles({
            ...filters,
            limit: 50,
        });
    };

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Files</h2>
                    <p className="text-muted-foreground">
                        Manage your files stored in Nhost
                    </p>
                </div>
                <UploadDialog onUpload={handleUpload} disabled={uploading || loading} />
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Stats Cards */}
            {stats && (
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
                            <FileIcon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalFiles}</div>
                            <p className="text-xs text-muted-foreground">
                                Across all types
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
                            <HardDrive className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatBytes(stats.totalSize)}</div>
                            <p className="text-xs text-muted-foreground">
                                In Nhost storage
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">File Types</CardTitle>
                            <FileIcon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {Object.keys(stats.byMimeType).length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Different MIME types
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                    <CardDescription>Search and filter your files</CardDescription>
                </CardHeader>
                <CardContent>
                    <FileFilters
                        onFilterChange={handleFilterChange}
                        availableTags={tags}
                    />
                </CardContent>
            </Card>

            {/* Files Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Files</CardTitle>
                    <CardDescription>
                        {total} file{total !== 1 ? 's' : ''} in storage
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <Skeleton key={i} className="h-16 w-full" />
                            ))}
                        </div>
                    ) : (
                        <FileTable
                            files={files}
                            onDelete={handleDelete}
                            onToggleVisibility={handleToggleVisibility}
                            loading={loading}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
