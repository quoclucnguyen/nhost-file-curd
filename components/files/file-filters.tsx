'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Search, X, Filter } from 'lucide-react';
import { useState, useEffect } from 'react';

interface FileFiltersProps {
    onFilterChange: (filters: {
        search?: string;
        mime_type?: string;
        tags?: string[];
        is_public?: boolean;
    }) => void;
    availableTags?: string[];
}

const MIME_TYPES = [
    { value: 'all', label: 'All Types' },
    { value: 'image/', label: 'Images' },
    { value: 'video/', label: 'Videos' },
    { value: 'audio/', label: 'Audio' },
    { value: 'application/pdf', label: 'PDF' },
    { value: 'text/', label: 'Text' },
    { value: 'application/', label: 'Other Documents' },
];

export function FileFilters({ onFilterChange, availableTags = [] }: FileFiltersProps) {
    const [search, setSearch] = useState('');
    const [mimeType, setMimeType] = useState('all');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [isPublic, setIsPublic] = useState<boolean | undefined>(undefined);
    const [debouncedSearch, setDebouncedSearch] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(search);
        }, 300);

        return () => clearTimeout(timeout);
    }, [search]);

    useEffect(() => {
        onFilterChange({
            search: debouncedSearch || undefined,
            mime_type: mimeType !== 'all' ? mimeType : undefined,
            tags: selectedTags.length > 0 ? selectedTags : undefined,
            is_public: isPublic,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch, mimeType, selectedTags, isPublic]);

    const handleAddTag = (tag: string) => {
        if (!selectedTags.includes(tag)) {
            setSelectedTags((prev) => [...prev, tag]);
        }
    };

    const handleRemoveTag = (tag: string) => {
        setSelectedTags((prev) => prev.filter(t => t !== tag));
    };

    const handleClearAll = () => {
        setSearch('');
        setMimeType('all');
        setSelectedTags([]);
        setIsPublic(undefined);
    };

    const hasActiveFilters =
        search.length > 0 ||
        mimeType !== 'all' ||
        selectedTags.length > 0 ||
        isPublic !== undefined;

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search files..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {/* MIME Type Filter */}
                <Select value={mimeType} onValueChange={setMimeType}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="File type" />
                    </SelectTrigger>
                    <SelectContent>
                        {MIME_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                                {type.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Visibility Filter */}
                <Select
                    value={isPublic === undefined ? 'all' : String(isPublic)}
                    onValueChange={(v: string) => setIsPublic(v === 'all' ? undefined : v === 'true')}
                >
                    <SelectTrigger className="w-full sm:w-[140px]">
                        <SelectValue placeholder="Visibility" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="true">Public</SelectItem>
                        <SelectItem value="false">Private</SelectItem>
                    </SelectContent>
                </Select>

                {/* Clear All */}
                {hasActiveFilters && (
                    <Button variant="ghost" size="icon" onClick={handleClearAll}>
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </div>

            {/* Selected Tags */}
            {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {selectedTags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="gap-1">
                            {tag}
                            <button
                                onClick={() => handleRemoveTag(tag)}
                                className="ml-1 rounded-full hover:bg-background"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}

            {/* Available Tags */}
            {availableTags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Filter className="h-3 w-3" />
                        Tags:
                    </span>
                    {availableTags.slice(0, 10).map((tag) => (
                        <Badge
                            key={tag}
                            variant="outline"
                            className="cursor-pointer hover:bg-secondary"
                            onClick={() => handleAddTag(tag)}
                        >
                            {tag}
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}
