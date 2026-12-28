import type { HttpRequestOptions } from '../Types/index.js';
export declare const VERSION_FETCH_TIMEOUT_MS = 10000;
export declare function requestWaWebVersion(options?: HttpRequestOptions): Promise<{
    response: Response;
    version?: [number, number, number];
}>;
