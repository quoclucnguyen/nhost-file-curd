declare module 'swagger-ui-dist' {
    type Plugin = unknown;
    type Preset = unknown;

    interface SwaggerUIOpts {
        spec?: object;
        url?: string;
        domNode?: HTMLElement;
        defaultModelsExpandDepth?: number;
        defaultModelExpandDepth?: number;
        docExpansion?: 'list' | 'full' | 'none';
        filter?: boolean | string;
        tryItOutEnabled?: boolean;
        presets?: Preset[];
        plugins?: Plugin[];
        layout?: string;
        validatorUrl?: string | boolean;
        onComplete?: () => void;
        syntaxHighlight?: {
            activate?: boolean;
            theme?: string;
        };
    }

    interface SwaggerUIBundleConstructor {
        (opts: SwaggerUIOpts): void;
    }

    interface SwaggerUIModule {
        SwaggerUIBundle: SwaggerUIBundleConstructor;
        SwaggerUIStandalonePreset: Preset;
        absolutePath: string;
        getAbsoluteFSPath: string;
    }

    const swaggerUiDist: SwaggerUIModule;
    export = swaggerUiDist;
}

declare module 'swagger-ui-dist/swagger-ui.css' {
    const css: string;
    export default css;
}
