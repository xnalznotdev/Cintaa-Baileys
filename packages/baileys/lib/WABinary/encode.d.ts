import type { BinaryNode, BinaryNodeCodingOptions } from './types.js';
/**
 * Turns a node into bytes.
 *
 * @param node - the node
 * @param opts - the tables to use
 * @param buffer - what to write in front
 * @returns the bytes
 */
export declare const encodeBinaryNode: (node: BinaryNode, opts?: Pick<BinaryNodeCodingOptions, "TAGS" | "TOKEN_MAP">, buffer?: number[]) => Buffer;
