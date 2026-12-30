import { type Agent } from 'https';
import type { WAMediaUploadFunction, WAUrlInfo } from '../Types/index.js';
import type { ILogger } from './logger.js';
/**
 * Checks that a link leads to a public address, so a link preview can't reach your local network.
 *
 * @param url - the link
 * @returns the first address of its server
 * @throws `Boom` 400 if it isn't an `http` or `https` link, or 403 if an address isn't public
 */
export declare const assertPublicHttpUrl: (url: string) => Promise<string>;
/** How to make a link preview. */
export type URLGenerationOptions = {
    /** The width of the image, in pixels. */
    thumbnailWidth: number;
    /** How to download the page and its image. */
    fetchOpts: {
        /** Timeout in ms. */
        timeout: number;
        /** Put in front of the link, for proxies that work that way. */
        proxyUrl?: string;
        /** An undici dispatcher, for example a `ProxyAgent`. The address is checked before each request, not when the dispatcher connects. */
        dispatcher?: RequestInit['dispatcher'];
        /** Node http(s) Agent (for example an HttpsProxyAgent), checked the same way as `dispatcher`. */
        agent?: Agent;
        /** Refuse thumbnail images larger than this many bytes. */
        maxContentLength?: number;
        /** Headers for the requests. Another website gets only harmless ones. */
        headers?: HeadersInit;
    };
    /** Uploads the image, so WhatsApp can show a large preview. Pass `sock.waUploadToServer`. */
    uploadImage?: WAMediaUploadFunction;
    /** Gets errors. */
    logger?: ILogger;
};
/**
 * Makes the preview of a link. Needs `link-preview-js`.
 *
 * @param text - the link
 * @param opts - how to make it
 * @returns the preview, or `undefined` if the page has no title or couldn't be read
 */
export declare const getUrlInfo: (text: string, opts?: URLGenerationOptions) => Promise<WAUrlInfo | undefined>;
