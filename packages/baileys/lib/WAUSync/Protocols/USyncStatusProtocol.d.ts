import type { USyncQueryProtocol } from '../../Types/USync.js';
import { type BinaryNode } from '../../WABinary/index.js';
/** A user's About text. */
export type StatusData = {
    /** The text. `''` or `null` if there is none or they hide it from you. */
    status?: string | null;
    /** When they set it. */
    setAt?: Date;
    /** Only from `fetchStatus`, when the user picked one. */
    emoji?: string;
    /** Seconds the About lasts after `setAt`, missing when it doesn't expire or WhatsApp didn't say. */
    duration?: number;
};
/** Asks WhatsApp for users' About texts. Add it with `withStatusProtocol()`. */
export declare class USyncStatusProtocol implements USyncQueryProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(): null;
    parser(node: BinaryNode): StatusData | undefined;
}
