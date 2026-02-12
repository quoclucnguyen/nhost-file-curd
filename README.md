# Dashboard App - File Management with Nhost & Neon

A Next.js dashboard application with full CRUD file management using Nhost Storage and Neon PostgreSQL.

## Features

- **Upload Files** - Drag & drop interface with file metadata
- **List Files** - Paginated table with search and filters
- **Update Files** - Edit metadata (name, description, tags, visibility)
- **Delete Files** - Remove files from both storage and database
- **Storage Stats** - View total files, storage usage, and file type breakdown
- **Tag Management** - Organize files with tags
- **Visibility Control** - Make files public or private

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 16, React 19, TypeScript |
| UI | shadcn/ui, Tailwind CSS, Lucide Icons |
| Storage | Nhost Storage |
| Database | Neon PostgreSQL |
| File Upload | react-dropzone |

## Project Structure

```
dashboard-app/
├── app/
│   ├── api/
│   │   └── files/              # API routes for CRUD
│   │       ├── route.ts        # GET (list), POST (upload)
│   │       ├── [id]/route.ts   # GET, PATCH, DELETE by ID
│   │       ├── stats/route.ts  # GET storage statistics
│   │       └── tags/route.ts   # GET all tags
│   └── dashboard/
│       └── files/
│           └── page.tsx        # Files management UI
├── components/
│   ├── files/
│   │   ├── upload-dialog.tsx   # Upload modal with drag-drop
│   │   ├── file-table.tsx      # Files table with actions
│   │   └── file-filters.tsx    # Search & filter component
│   └── ui/                     # shadcn/ui components
├── hooks/
│   └── use-files.ts            # Custom hook for file operations
├── lib/
│   ├── db.ts                   # Database connection & types
│   ├── file-repository.ts      # Database operations (repository pattern)
│   └── nhost.ts                # Nhost client configuration
└── docs/
    └── schema.sql              # Database schema for Neon
```

## Getting Started

### 1. Prerequisites

- Node.js 18+ installed
- A [Nhost](https://nhost.io) account (free tier available)
- A [Neon](https://console.neon.tech) account (free tier available)

### 2. Clone and Install

```bash
npm install
```

### 3. Set Up Nhost

1. Go to [nhost.io](https://nhost.io) and create a new project
2. Note your **Subdomain** and **Region** from project settings

### 4. Set Up Neon Database

1. Go to [console.neon.tech](https://console.neon.tech)
2. Create a new project
3. Get the **Connection String** from Dashboard → Connection Details
4. Open the SQL Editor and run the schema from `docs/schema.sql`:

```sql
-- Create files table
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_name VARCHAR(500) NOT NULL,
    original_name VARCHAR(500) NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    description TEXT,
    tags TEXT[],
    uploaded_by VARCHAR(255),
    is_public BOOLEAN DEFAULT false,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_files_uploaded_by ON files(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_files_mime_type ON files(mime_type);
CREATE INDEX IF NOT EXISTS idx_files_created_at ON files(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_files_tags ON files USING GIN(tags);
```

### 5. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:

```env
# Nhost Configuration
NEXT_PUBLIC_NHOST_SUBDOMAIN=your-project-subdomain
NEXT_PUBLIC_NHOST_REGION=ap-southeast-1

# Neon PostgreSQL Connection String
DATABASE_URL=postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000/dashboard/files](http://localhost:3000/dashboard/files) in your browser.

## API Reference

### List Files
```
GET /api/files?search=query&mime_type=image/&tags=tag1,tag2&is_public=true&limit=50&offset=0
```

### Upload File
```
POST /api/files
Content-Type: multipart/form-data

file: <File>
description: "Optional description"
tags: "tag1,tag2,tag3"
is_public: "true"
uploaded_by: "user-id"
```

### Get File by ID
```
GET /api/files/:id
```

### Update File
```
PATCH /api/files/:id
Content-Type: application/json

{
  "original_name": "New Name.pdf",
  "description": "Updated description",
  "tags": ["tag1", "tag2"],
  "is_public": true
}
```

### Delete File
```
DELETE /api/files/:id
```

### Get Statistics
```
GET /api/files/stats
```

### Get All Tags
```
GET /api/files/tags
```

## Database Schema

### `files` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `file_name` | VARCHAR(500) | Stored filename in Nhost |
| `original_name` | VARCHAR(500) | Original filename when uploaded |
| `file_path` | VARCHAR(1000) | Path to file in Nhost storage |
| `file_size` | BIGINT | File size in bytes |
| `mime_type` | VARCHAR(100) | MIME type (e.g., image/jpeg) |
| `description` | TEXT | Optional file description |
| `tags` | TEXT[] | Array of tags for categorization |
| `uploaded_by` | VARCHAR(255) | User who uploaded (optional) |
| `is_public` | BOOLEAN | Whether file is publicly accessible |
| `download_count` | INTEGER | Number of times file was downloaded |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

## Building for Production

```bash
npm run build
npm start
```

## License

MIT
