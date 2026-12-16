import type { ByokApiFormat } from './catalog.js';
export type BrowserModelConfig = {
    apiFormat: ByokApiFormat;
    baseUrl: string;
    modelId: string;
    apiKey?: string;
};
/** Use only with a trusted endpoint. Omit apiKey when a gateway holds the key. */
export declare function createBrowserModel(config: BrowserModelConfig, transport?: typeof globalThis.fetch): import("@ai-sdk/provider").LanguageModelV4;
