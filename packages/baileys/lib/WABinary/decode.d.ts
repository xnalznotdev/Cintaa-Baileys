import type { BinaryNode, BinaryNodeCodingOptions } from './types.js';
/**
 * Removes the first byte of a frame, and decompresses the rest if that byte says so.
 *
 * @param buffer - the frame
 * @returns the bytes of the node
 */
export declare const decompressingIfRequired: (buffer: Buffer) => Promise<Buffer<ArrayBufferLike>>;
/**
 * Turns bytes that aren't compressed into a node.
 *
 * @param buffer - the bytes
 * @param opts - the tables to use
 * @param indexRef - where to start. Moves to the end of the node
 * @returns the node
 * @throws `Error` if the bytes end too early or are invalid
 */
export declare const decodeDecompressedBinaryNode: (buffer: Buffer, opts: Pick<BinaryNodeCodingOptions, "DOUBLE_BYTE_TOKENS" | "SINGLE_BYTE_TOKENS" | "TAGS">, indexRef?: {
    index: number;
}) => BinaryNode;
/**
 * Turns a frame from WhatsApp into a node.
 *
 * @param buff - the frame, decrypted
 * @returns the node
 */
export declare const decodeBinaryNode: (buff: Buffer) => Promise<BinaryNode>;
