'use client';

import { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
    FileIcon,
    Download,
    Trash2,
    Eye,
    EyeOff,
    MoreVertical,
    FileText,
    Image as ImageIcon,
    Video,
    Music,
    Archive,
    Copy,
    Check,
} from 'lucide-react';
import { FileRecord } from '@/hooks/use-files';
import { toast } from 'sonner';

interface FileTableProps {
    files: FileRecord[];
    onDelete?: (id: string) => void;
    onToggleVisibility?: (id: string, isPublic: boolean) => void;
    loading?: boolean;
}

function getFileIcon(mimeType: string) {
    if (mimeType.startsWith('image/')) return ImageIcon;
    if (mimeType.startsWith('video/')) return Video;
    if (mimeType.startsWith('audio/')) return Music;
    if (mimeType.includes('pdf') || mimeType.includes('document')) return FileText;
    if (mimeType.includes('zip') || mimeType.includes('archive') || mimeType.includes('tar')) return Archive;
    return FileIcon;
}

function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function FileTable({ files, onDelete, onToggleVisibility, loading }: FileTableProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [copyingId, setCopyingId] = useState<string | null>(null);

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        try {
            await onDelete?.(id);
        } finally {
            setDeletingId(null);
        }
    };

    const handleDownload = async (file: FileRecord) => {
        // Use the download endpoint which increments counter
        const downloadUrl = `/api/files/${file.id}/download`;
        window.open(downloadUrl, '_blank');
        toast.success('Download started', {
            description: `Downloading ${file.original_name}`,
        });
    };

    const handleCopyLink = async (file: FileRecord) => {
        if (!file.is_public) {
            toast.error('File is not public', {
                description: 'Make the file public first to share it',
            });
            return;
        }

        setCopyingId(file.id);

        try {
            // Get the shareable URL
            const response = await fetch(`/api/files/${file.id}/share`);
            const result = await response.json();

            if (result.success) {
                await navigator.clipboard.writeText(result.data.shareUrl);
                toast.success('Link copied!', {
                    description: 'Shareable link has been copied to clipboard',
                });
            } else {
                toast.error('Failed to get link', {
                    description: result.error || 'Unknown error',
                });
            }
        } catch {
            toast.error('Failed to copy link', {
                description: 'An error occurred while copying link',
            });
        } finally {
            setCopyingId(null);
        }
    };

    if (files.length === 0 && !loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileIcon className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No files found</h3>
                <p className="text-sm text-muted-foreground mt-1">
                    Upload your first file to get started
                </p>
            </div>
        );
    }

    return (
        <div className="border rounded-lg overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[40px]"></TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead>Visibility</TableHead>
                        <TableHead>Downloads</TableHead>
                        <TableHead>Uploaded</TableHead>
                        <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {files.map((file) => {
                        const FileIconComponent = getFileIcon(file.mime_type);
                        const isDeleting = deletingId === file.id;
                        const isCopying = copyingId === file.id;

                        return (
                            <TableRow key={file.id} className={isDeleting ? 'opacity-50' : ''}>
                                <TableCell>
                                    <FileIconComponent className="h-4 w-4 text-muted-foreground" />
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium truncate max-w-[200px]">
                                            {file.original_name}
                                        </span>
                                        {file.description && (
                                            <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                                                {file.description}
                                            </span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="text-xs">
                                        {file.mime_type.split('/')[1]?.toUpperCase() || 'FILE'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {formatFileSize(file.file_size)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        {file.tags?.slice(0, 2).map((tag) => (
                                            <Badge key={tag} variant="secondary" className="text-xs">
                                                {tag}
                                            </Badge>
                                        ))}
                                        {(file.tags?.length || 0) > 2 && (
                                            <Badge variant="secondary" className="text-xs">
                                                +{file.tags!.length - 2}
                                            </Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge
                                        variant={file.is_public ? 'default' : 'secondary'}
                                        className="gap-1"
                                    >
                                        {file.is_public ? (
                                            <>
                                                <Eye className="h-3 w-3" />
                                                Public
                                            </>
                                        ) : (
                                            <>
                                                <EyeOff className="h-3 w-3" />
                                                Private
                                            </>
                                        )}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {file.download_count}
                                </TableCell>
                                <TableCell className="text-muted-foreground text-sm">
                                    {formatDate(file.created_at)}
                                </TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                disabled={isDeleting || isCopying}
                                            >
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            {/* Download */}
                                            <DropdownMenuItem onClick={() => handleDownload(file)}>
                                                <Download className="mr-2 h-4 w-4" />
                                                Download
                                            </DropdownMenuItem>

                                            {/* Copy Share Link */}
                                            <DropdownMenuItem
                                                onClick={() => handleCopyLink(file)}
                                                disabled={!file.is_public || isCopying}
                                            >
                                                {isCopying ? (
                                                    <Check className="mr-2 h-4 w-4 text-green-500" />
                                                ) : (
                                                    <Copy className="mr-2 h-4 w-4" />
                                                )}
                                                Copy Link
                                            </DropdownMenuItem>

                                            <DropdownMenuSeparator />

                                            {/* Toggle Visibility */}
                                            <DropdownMenuItem
                                                onClick={() => onToggleVisibility?.(file.id, !file.is_public)}
                                            >
                                                {file.is_public ? (
                                                    <>
                                                        <EyeOff className="mr-2 h-4 w-4" />
                                                        Make Private
                                                    </>
                                                ) : (
                                                    <>
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Make Public
                                                    </>
                                                )}
                                            </DropdownMenuItem>

                                            <DropdownMenuSeparator />

                                            {/* Delete */}
                                            <DropdownMenuItem
                                                className="text-destructive"
                                                onClick={() => handleDelete(file.id)}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}