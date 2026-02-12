import { NextRequest, NextResponse } from 'next/server';
import { getOpenApiSpec } from '@/lib/openapi-spec';

/**
 * GET /api/swagger - Get OpenAPI specification as JSON
 *
 * This endpoint returns the raw OpenAPI 3.1.0 specification in JSON format.
 * It can be used for:
 * - Code generation tools (OpenAPI Generator, etc.)
 * - API validation
 * - Integration with other documentation tools
 */
export async function GET(request: NextRequest) {
    const spec = getOpenApiSpec(
        process.env.NEXT_PUBLIC_API_URL || request.nextUrl.origin
    );

    return NextResponse.json(spec, {
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        },
    });
}

/**
 * OPTIONS /api/swagger - Handle CORS preflight
 */
export async function OPTIONS() {
    return new NextResponse(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        },
    });
}
