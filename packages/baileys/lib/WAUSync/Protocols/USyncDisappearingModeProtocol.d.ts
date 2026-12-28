import type { USyncQueryProtocol } from '../../Types/USync.js';
import { type BinaryNode } from '../../WABinary/index.js';
/** A user's default timer for new chats. */
export type DisappearingModeData = {
    /** How long messages last, in seconds. `0` means forever. */
    duration: number;
    /** When they set it. */
    setAt?: Date;
};
/** Asks WhatsApp for users' default timer for new chats. Add it with `withDisappearingModeProtocol()`. */
export declare class USyncDisappearingModeProtocol implements USyncQueryProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(): null;
    parser(node: BinaryNode): DisappearingModeData | undefined;
}
