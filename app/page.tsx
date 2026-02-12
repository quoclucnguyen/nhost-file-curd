import Link from "next/link"
import { HardDrive, Upload, FolderOpen, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-background to-muted p-4">
      <div className="w-full max-w-4xl space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <HardDrive className="h-8 w-8" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">File Manager</h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Securely store, organize, and share your files with our simple file management solution.
          </p>
          <Link href="/dashboard/files">
            <Button size="lg" className="mt-4">
              Get Started
            </Button>
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <Upload className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Easy Upload</CardTitle>
              <CardDescription>
                Drag and drop files or browse to upload. Add descriptions and tags for organization.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <FolderOpen className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Organize & Search</CardTitle>
              <CardDescription>
                Filter by tags, file types, or search by name to find files quickly.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Secure Sharing</CardTitle>
              <CardDescription>
                Control visibility with public/private settings and generate shareable links.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </main>
  )
}
