import type { USyncQueryProtocol } from '../../Types/USync.js';
import { type BinaryNode } from '../../WABinary/index.js';
import { USyncUser } from '../USyncUser.js';
/** Whether to get phone numbers or LIDs. */
export type USyncAddressingMode = 'pn' | 'lid';
/** Asks whether users are on WhatsApp. Add it with `withContactProtocol()`. */
export declare class USyncContactProtocol implements USyncQueryProtocol {
    name: string;
    /** Whether to get phone numbers or LIDs. */
    addressingMode?: USyncAddressingMode;
    constructor(addressingMode?: USyncAddressingMode);
    getQueryElement(): BinaryNode;
    getUserElement(user: USyncUser): BinaryNode;
    parser(node: BinaryNode): boolean;
}
