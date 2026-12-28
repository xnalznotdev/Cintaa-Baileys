import { proto } from 'protococktail';
import { type BinaryNode } from './types.js';
/**
 * Finds the children of a node with a certain tag.
 *
 * @param node - the node
 * @param childTag - the tag
 * @returns the children. Empty if there are none
 */
export declare const getBinaryNodeChildren: (node: BinaryNode | undefined, childTag: string) => BinaryNode[];
/**
 * Finds the first child of a node with a certain tag.
 *
 * @param node - the node
 * @param childTag - the tag
 * @returns the child, or `undefined`
 */
export declare const getBinaryNodeChild: (node: BinaryNode | undefined, childTag: string) => BinaryNode | undefined;
/**
 * Gives all children of a node.
 *
 * @param node - the node
 * @returns the children. Empty if its content isn't a list
 */
export declare const getAllBinaryNodeChildren: ({ content }: BinaryNode) => BinaryNode[];
/**
 * Reads the bytes in a child.
 *
 * @param node - the node
 * @param childTag - the child's tag
 * @returns the bytes, or `undefined`
 */
export declare const getBinaryNodeChildBuffer: (node: BinaryNode | undefined, childTag: string) => Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike> | undefined;
/**
 * Reads the text in a child.
 *
 * @param node - the node
 * @param childTag - the child's tag
 * @returns the text, or `undefined`
 */
export declare const getBinaryNodeChildString: (node: BinaryNode | undefined, childTag: string) => string | undefined;
/**
 * Reads the number in a child.
 *
 * @param node - the node
 * @param childTag - the child's tag
 * @param length - how many bytes it has
 * @returns the number, or `undefined`
 */
export declare const getBinaryNodeChildUInt: (node: BinaryNode, childTag: string, length: number) => number | undefined;
/**
 * Checks that WhatsApp didn't answer with an error.
 *
 * @param node - the answer
 * @throws `Boom` with WhatsApp's text and its code in `data`. Group creation and addition limits
 * are available in `output.payload.rateLimit` when supplied.
 */
export declare const assertNodeErrorFree: (node: BinaryNode) => void;
/**
 * Turns children that each have a name and a value into an object.
 *
 * @param node - the node
 * @param tag - the children's tag
 * @returns the values by name
 */
export declare const reduceBinaryNodeToDictionary: (node: BinaryNode, tag: string) => {
    [_: string]: string;
};
/**
 * Decodes the `<message>` children of a node.
 *
 * @param node - the node
 * @returns the messages
 */
export declare const getBinaryNodeMessages: ({ content }: BinaryNode) => proto.WebMessageInfo[];
/**
 * Writes a node as XML, for logs.
 *
 * @param node - the node
 * @param i - how far to indent it
 * @returns the text
 */
export declare function binaryNodeToString(node: BinaryNode | BinaryNode['content'], i?: number): string;
