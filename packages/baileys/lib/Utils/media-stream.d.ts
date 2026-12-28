import type { WAMediaUpload } from '../Types/index.js';
/** The bytes of a chunk. A stream of the caller can give strings or other byte views, not only Buffers */
export declare const chunkToBuffer: (chunk: Buffer | ArrayBufferView | Uint8Array | string) => Buffer;
export type ReadOptions = RequestInit & {
    maxContentLength?: number;
};
/**
 * Reads media in chunks, and stops when it is over `maxBytes`. A download is also held to `maxContentLength`,
 * as `encryptedStream` does. The signal ends the read even while the source gives nothing.
 */
export declare function readChunks(media: WAMediaUpload, opts?: ReadOptions, maxBytes?: number): AsyncGenerator<Buffer<ArrayBufferLike>, void, unknown>;
