'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import swaggerModule from 'swagger-ui-dist';
import 'swagger-ui-dist/swagger-ui.css';
import { openapiSpec } from '@/lib/openapi-spec';

const pageTitle = 'API Documentation - Dashboard App';

export default function ApiDocsPage() {
    const swaggerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (swaggerRef.current && typeof window !== 'undefined') {
            // swagger-ui-dist exports a module with SwaggerUIBundle and SwaggerUIStandalonePreset
            const { SwaggerUIBundle } = swaggerModule;

            SwaggerUIBundle({
                spec: openapiSpec,
                domNode: swaggerRef.current,
                defaultModelsExpandDepth: 1,
                defaultModelExpandDepth: 1,
                docExpansion: 'list',
                filter: true,
                tryItOutEnabled: true,
                layout: 'BaseLayout',
                validatorUrl: false,
            });
        }
    }, []);

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b bg-card">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-primary"
                        >
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                            <line x1="10" y1="9" x2="8" y2="9" />
                        </svg>
                        <div>
                            <h1 className="text-xl font-semibold text-foreground">{pageTitle}</h1>
                            <p className="text-sm text-muted-foreground">
                                Interactive API documentation and testing interface
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/"
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        ← Back to Dashboard
                    </Link>
                </div>
            </header>

            {/* Swagger UI */}
            <main className="swagger-ui-wrapper">
                <div ref={swaggerRef} id="swagger-ui-container" />
            </main>

            <style jsx global>{`
                .swagger-ui-wrapper {
                    --swagger-ui-color-primary: #3b82f6;
                    --swagger-ui-color-primary-hover: #2563eb;
                }

                .swagger-ui {
                    font-family: system-ui, -apple-system, sans-serif;
                }

                .swagger-ui .information-container {
                    margin: 0;
                    padding: 2rem 0;
                }

                .swagger-ui .info {
                    margin: 0;
                }

                .swagger-ui .topbar {
                    display: none;
                }

                .swagger-ui .scheme-container {
                    margin: 0;
                    padding: 0;
                    box-shadow: none;
                }

                .swagger-ui .opblock {
                    border-radius: 0.5rem;
                    margin-bottom: 1rem;
                    box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);
                }

                .swagger-ui .opblock .opblock-summary {
                    border-radius: 0.5rem 0.5rem 0 0;
                }

                .swagger-ui .opblock.opblock-get {
                    border-color: #3b82f6;
                }

                .swagger-ui .opblock.opblock-post {
                    border-color: #22c55e;
                }

                .swagger-ui .opblock.opblock-patch {
                    border-color: #f59e0b;
                }

                .swagger-ui .opblock.opblock-delete {
                    border-color: #ef4444;
                }

                .swagger-ui .btn.authorize {
                    background-color: #3b82f6;
                    border-color: #3b82f6;
                    color: white;
                }

                .swagger-ui .btn.authorize:hover {
                    background-color: #2563eb;
                    border-color: #2563eb;
                }

                .swagger-ui .execute-wrapper .btn.execute {
                    background-color: #22c55e;
                    border-color: #22c55e;
                    color: white;
                }

                .swagger-ui .execute-wrapper .btn.execute:hover {
                    background-color: #16a34a;
                    border-color: #16a34a;
                }

                .swagger-ui .model {
                    font-size: 0.875rem;
                }

                .swagger-ui .model-title {
                    font-size: 0.875rem;
                }

                .swagger-ui section.models {
                    border-radius: 0.5rem;
                    box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);
                }

                .swagger-ui .model-box {
                    background: transparent;
                }

                .swagger-ui .responses-inner h4,
                .swagger-ui .responses-inner h5 {
                    font-size: 0.875rem;
                }

                .swagger-ui .tab li {
                    font-size: 0.875rem;
                    padding: 0 1rem;
                }

                .swagger-ui textarea {
                    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
                    font-size: 0.875rem;
                }

                .swagger-ui .response-col_status {
                    min-width: 80px;
                }

                .swagger-ui .parameters-col_description {
                    max-width: 100%;
                }
            `}</style>
        </div>
    );
}
