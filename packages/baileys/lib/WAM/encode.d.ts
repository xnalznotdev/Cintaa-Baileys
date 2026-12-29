import { BinaryInfo } from './BinaryInfo';
/**
 * Encodes usage statistics. Send the result with `sock.sendWAMBuffer()`.
 *
 * @param binaryInfo - the statistics
 * @returns the bytes
 */
export declare const encodeWAM: (binaryInfo: BinaryInfo) => Buffer<ArrayBuffer>;
