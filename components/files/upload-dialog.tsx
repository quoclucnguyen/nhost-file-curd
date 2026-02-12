'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileIcon, X, Check } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface UploadDialogProps {
    onUpload: (file: File, options: { description?: string; tags?: string[]; is_public?: boolean }) => Promise<void>;
    disabled?: boolean;
}

export function UploadDialog({ onUpload, disabled }: UploadDialogProps) {
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setFile(acceptedFiles[0]);
            setError(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        maxFiles: 1,
        disabled: uploading,
    });

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setError(null);
        setUploadProgress(0);

        // Simulate progress
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 90) {
                    clearInterval(progressInterval);
                    return 90;
                }
                return prev + 10;
            });
        }, 100);

        try {
            const tagArray = tags.split(',').map(t => t.trim()).filter(Boolean);
            await onUpload(file, {
                description: description || undefined,
                tags: tagArray.length > 0 ? tagArray : undefined,
                is_public: isPublic,
            });

            setUploadProgress(100);
            clearInterval(progressInterval);

            // Reset and close
            setTimeout(() => {
                setFile(null);
                setDescription('');
                setTags('');
                setIsPublic(false);
                setUploadProgress(0);
                setOpen(false);
            }, 500);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Upload failed');
            clearInterval(progressInterval);
        } finally {
            setUploading(false);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button disabled={disabled}>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload File
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Upload File</DialogTitle>
                    <DialogDescription>
                        Upload a file to Nhost storage. Maximum file size is 50MB.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Dropzone */}
                    {!file ? (
                        <div
                            {...getRootProps()}
                            className={`
                                border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
                                transition-colors
                                ${isDragActive
                                    ? 'border-primary bg-primary/5'
                                    : 'border-muted-foreground/25 hover:border-primary/50'
                                }
                                ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                        >
                            <input {...getInputProps()} />
                            <FileIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            {isDragActive ? (
                                <p className="text-sm">Drop the file here...</p>
                            ) : (
                                <div>
                                    <p className="text-sm font-medium">
                                        Drag & drop a file here, or click to select
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Any file type up to 50MB
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* File preview */
                        <div className="border rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                    <FileIcon className="h-10 w-10 text-primary" />
                                    <div>
                                        <p className="font-medium text-sm">{file.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatFileSize(file.size)}
                                        </p>
                                    </div>
                                </div>
                                {!uploading && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => setFile(null)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>

                            {uploading && (
                                <div className="mt-4">
                                    <Progress value={uploadProgress} className="h-2" />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Uploading... {uploadProgress}%
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            placeholder="Add a description for this file..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={uploading}
                            rows={2}
                        />
                    </div>

                    {/* Tags */}
                    <div className="space-y-2">
                        <Label htmlFor="tags">Tags</Label>
                        <Input
                            id="tags"
                            placeholder="document, invoice, 2024"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            disabled={uploading}
                        />
                        <p className="text-xs text-muted-foreground">
                            Separate tags with commas
                        </p>
                    </div>

                    {/* Public toggle */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="is_public"
                            checked={isPublic}
                            onChange={(e) => setIsPublic(e.target.checked)}
                            disabled={uploading}
                            className="h-4 w-4 rounded border-gray-300"
                        />
                        <Label htmlFor="is_public" className="cursor-pointer">
                            Make file publicly accessible
                        </Label>
                    </div>

                    {error && (
                        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                            {error}
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={uploading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpload}
                        disabled={!file || uploading}
                    >
                        {uploading ? (
                            <>
                                <Upload className="mr-2 h-4 w-4 animate-pulse" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <Check className="mr-2 h-4 w-4" />
                                Upload
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
