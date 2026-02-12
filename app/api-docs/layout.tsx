import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'API Documentation - Dashboard App',
    description: 'Interactive API documentation for the Dashboard App file management system',
};

export default function ApiDocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
