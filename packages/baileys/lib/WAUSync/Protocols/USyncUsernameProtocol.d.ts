import type { USyncQueryProtocol } from '../../Types/USync';
import { type BinaryNode } from '../../WABinary';
import { USyncUser } from '../USyncUser';
/** Asks WhatsApp for users' usernames. Add it with `withUsernameProtocol()`. */
export declare class USyncUsernameProtocol implements USyncQueryProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(user: USyncUser): BinaryNode | null;
    parser(node: BinaryNode): string | null;
}
