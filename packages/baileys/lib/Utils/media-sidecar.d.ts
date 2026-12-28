import type { ILogger } from './logger.js';
/**
 * Computes the streaming sidecar for encrypted video and audio uploads.
 * Each 10-byte entry is HMAC-SHA256 over a 64 KiB slice of (iv || ciphertext || mac)
 * plus the 16 bytes that follow it, matching WAWebCryptoCalculateStreamingSidecar.
 */
export declare const createStreamingSidecar: (macKey: Uint8Array, iv: Uint8Array) => {
    update: (buff: Uint8Array) => void;
    finalize: () => Buffer<ArrayBuffer> | undefined;
};
export type FirstFrameSidecarResult = {
    firstFrameSidecar: Buffer;
    firstFrameLength: number;
};
/**
 * Computes firstFrameLength and firstFrameSidecar for encrypted animated WebP stickers.
 * Walks RIFF chunk headers in O(1) memory so optional chunks (such as ICCP) before ANIM
 * are handled. Matches WAWebWebpParseWebp and WAWebCryptoCalculateFirstFrameSidecar.
 */
export declare const createFirstFrameSidecar: (macKey: Uint8Array, iv: Uint8Array) => {
    feedPlaintext: (buff: Buffer) => void;
    feedCipher: (buff: Buffer) => void;
    finalize: (fileLength: number) => FirstFrameSidecarResult | undefined;
};
/**
 * Aligns progressive JPEG scan lengths to AES-CBC 16-byte block boundaries over the
 * encrypted file (ciphertext || mac). Matches WAAlignChunkLengthsToMultipleOfAesBlockSize.
 */
export declare const alignScanLengthsToAesBlocks: (scanLengths: number[], totalEncryptedBytes: number) => number[];
export type ScansSidecarResult = {
    scansSidecar: Buffer;
    scanLengths: number[];
};
/**
 * Parses progressive JPEG scan boundaries in O(1) memory while plaintext streams past,
 * then streams the completed encrypted file to compute scansSidecar.
 * Matches WAProgressiveJpegGetScanOffsets, WAAlignChunkLengthsToMultipleOfAesBlockSize,
 * and WAProgressiveJpegGetPJpegDetails.
 */
export declare const createScansSidecar: (macKey: Uint8Array, iv: Uint8Array, logger?: ILogger) => {
    feedPlaintext: (buff: Buffer) => void;
    finalize: (fileLength: number, encFilePath: string) => Promise<ScansSidecarResult | undefined>;
};
