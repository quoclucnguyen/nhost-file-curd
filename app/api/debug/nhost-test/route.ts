import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/debug/nhost-test - Test Nhost storage connection
 * Debug endpoint to check Nhost configuration
 */
export async function GET(request: NextRequest) {
    const subdomain = process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN;
    const region = process.env.NEXT_PUBLIC_NHOST_REGION;
    const adminSecret = process.env.NHOST_ADMIN_SECRET;

    type UploadTestResult = {
        error?: string;
        status?: number;
        ok?: boolean;
        data?: unknown;
    };

    type DebugResult = {
        config: {
            subdomain: string;
            region: string;
            adminSecretSet: boolean;
        };
        testUrls: {
            storageUrl: string;
            backendUrl: string;
        };
        uploadTest?: UploadTestResult;
    };

    const result: DebugResult = {
        config: {
            subdomain: subdomain || 'NOT_SET',
            region: region || 'NOT_SET',
            adminSecretSet: !!adminSecret,
        },
        testUrls: {
            storageUrl: subdomain && region ? `https://${subdomain}.storage.${region}.nhost.run/v1/files` : 'NOT_CONFIGURED',
            backendUrl: subdomain && region ? `https://${subdomain}.${region}.nhost.run` : 'NOT_CONFIGURED',
        },
    };

    // Test actual upload if file provided
    const urlParams = request.nextUrl.searchParams;
    if (urlParams.get('test') === 'upload') {
        try {
            const formData = new FormData();
            formData.append('file[]', new Blob(['test content'], { type: 'text/plain' }));

            const uploadUrl = result.testUrls.storageUrl;
            if (!uploadUrl || uploadUrl === 'NOT_CONFIGURED') {
                result.uploadTest = { error: 'Nhost not configured' };
            } else {
                const uploadResponse = await fetch(uploadUrl, {
                    method: 'POST',
                    headers: adminSecret ? { 'X-Hasura-Admin-Secret': adminSecret } : {},
                    body: formData,
                });

                const responseData = await uploadResponse.json().catch(() => null);
                result.uploadTest = {
                    status: uploadResponse.status,
                    ok: uploadResponse.ok,
                    data: responseData,
                };
            }
        } catch (error) {
            result.uploadTest = {
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    return NextResponse.json(result);
}
