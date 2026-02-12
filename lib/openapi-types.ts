/**
 * TypeScript types for OpenAPI 3.1.0 Specification
 */

export interface OpenAPISpec {
    openapi: string;
    info: InfoObject;
    servers?: ServerObject[];
    paths: PathsObject;
    components?: ComponentsObject;
    tags?: TagObject[];
}

export interface InfoObject {
    title: string;
    version: string;
    description?: string;
    contact?: ContactObject;
    license?: LicenseObject;
}

export interface ContactObject {
    name?: string;
    email?: string;
    url?: string;
}

export interface LicenseObject {
    name: string;
    url?: string;
}

export interface ServerObject {
    url: string;
    description: string;
    variables?: Record<string, ServerVariableObject>;
}

export interface ServerVariableObject {
    enum?: (string | number)[];
    default: string | number;
    description?: string;
}

export interface PathsObject {
    [path: string]: PathItemObject | undefined;
}

export interface PathItemObject {
    get?: OperationObject;
    post?: OperationObject;
    put?: OperationObject;
    patch?: OperationObject;
    delete?: OperationObject;
    options?: OperationObject;
    head?: OperationObject;
    trace?: OperationObject;
    parameters?: ParameterObject[];
}

export interface OperationObject {
    tags?: string[];
    summary?: string;
    description?: string;
    operationId?: string;
    parameters?: ParameterObject[];
    requestBody?: RequestBodyObject;
    responses: ResponsesObject;
    deprecated?: boolean;
    security?: SecurityRequirementObject[];
}

export interface ParameterObject {
    name: string;
    in: 'path' | 'query' | 'header' | 'cookie';
    description?: string;
    required?: boolean;
    deprecated?: boolean;
    schema: SchemaObject;
    example?: unknown;
}

export interface RequestBodyObject {
    description?: string;
    required?: boolean;
    content: Record<string, MediaTypeObject>;
}

export interface MediaTypeObject {
    schema?: SchemaObject;
    example?: unknown;
    examples?: Record<string, ExampleObject>;
}

export interface ExampleObject {
    summary?: string;
    description?: string;
    value?: unknown;
    externalValue?: string;
}

export interface ResponsesObject {
    [statusCode: string]: ResponseObject | ReferenceObject;
}

export interface ResponseObject {
    description: string;
    headers?: Record<string, HeaderObject | ReferenceObject>;
    content?: Record<string, MediaTypeObject>;
}

export interface HeaderObject {
    description?: string;
    schema?: SchemaObject;
    example?: unknown;
}

export interface ReferenceObject {
    $ref: string;
}

export interface SchemaObject {
    type?: string;
    format?: string;
    description?: string;
    nullable?: boolean;
    enum?: (string | number)[];
    default?: unknown;
    example?: unknown;
    properties?: Record<string, SchemaObject | ReferenceObject>;
    required?: string[];
    items?: SchemaObject | ReferenceObject;
    allOf?: (SchemaObject | ReferenceObject)[];
    anyOf?: (SchemaObject | ReferenceObject)[];
    oneOf?: (SchemaObject | ReferenceObject)[];
    additionalProperties?: SchemaObject | ReferenceObject | boolean;
    discriminator?: DiscriminatorObject;
    readOnly?: boolean;
    writeOnly?: boolean;
    xml?: XmlObject;
    externalDocs?: ExternalDocumentationObject;
    deprecated?: boolean;
    maxProperties?: number;
    minProperties?: number;
    minimum?: number;
    maximum?: number;
    exclusiveMinimum?: number;
    exclusiveMaximum?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    multipleOf?: number;
    // Allow $ref for inline references
    $ref?: string;
}

export interface DiscriminatorObject {
    propertyName: string;
    mapping?: Record<string, string>;
}

export interface XmlObject {
    name?: string;
    namespace?: string;
    prefix?: string;
    attribute?: boolean;
    wrapped?: boolean;
}

export interface ExternalDocumentationObject {
    description?: string;
    url: string;
}

export interface ComponentsObject {
    schemas?: Record<string, SchemaObject>;
    responses?: Record<string, ResponseObject | ReferenceObject>;
    parameters?: Record<string, ParameterObject>;
    examples?: Record<string, ExampleObject>;
    requestBodies?: Record<string, RequestBodyObject>;
    headers?: Record<string, HeaderObject>;
    securitySchemes?: Record<string, SecuritySchemeObject>;
    links?: Record<string, LinkObject>;
    callbacks?: Record<string, CallbackObject>;
}

export interface SecuritySchemeObject {
    type: string;
    description?: string;
    name?: string;
    in?: string;
    scheme?: string;
    bearerFormat?: string;
    flows?: OAuthFlowsObject;
    openIdConnectUrl?: string;
}

export interface OAuthFlowsObject {
    implicit?: OAuthFlowObject;
    password?: OAuthFlowObject;
    clientCredentials?: OAuthFlowObject;
    authorizationCode?: OAuthFlowObject;
}

export interface OAuthFlowObject {
    authorizationUrl?: string;
    tokenUrl?: string;
    refreshUrl?: string;
    scopes: Record<string, string>;
}

export interface SecurityRequirementObject {
    [name: string]: string[];
}

export interface TagObject {
    name: string;
    description?: string;
    externalDocs?: ExternalDocumentationObject;
}

export interface LinkObject {
    operationRef?: string;
    operationId?: string;
    parameters?: Record<string, unknown>;
    requestBody?: unknown;
    description?: string;
    server?: ServerObject;
}

export interface CallbackObject {
    [expression: string]: PathItemObject;
}
