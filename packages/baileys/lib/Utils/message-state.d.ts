import type { Contact, WAMessage, WAMessageKey } from '../Types/index.js';
type ParentUpdate = {
    /** The original message, from your account's perspective. */
    key: WAMessageKey;
    /** The user who changed the message, without a device suffix. */
    actor: string;
    /** The ID of the change, used to order changes with the same timestamp. */
    id: string;
    /** When the actor made the change, in Unix milliseconds. */
    senderTimestampMs: number;
};
/** A change to whether a disappearing message stays in the chat. */
export type KeepUpdate = ParentUpdate & {
    /** Whether the actor kept the message or undid a keep. */
    action: 'keep' | 'undo';
    /** The original author undid a keep. Only the author can keep the message again. */
    authorVeto: boolean;
};
/**
 * Reads a keep or undo without changing the original message.
 * The sender of the change says who wrote that message. Compare `key` with the message you stored before you save the
 * result, or another member could make it look like the author undid a keep.
 *
 * @param message - the message carrying the change
 * @param me - your account, including its LID when available
 * @param previous - the last change for this message, to ignore older changes and respect an author's veto
 * @returns the change to apply, or `undefined` for unrelated, invalid or superseded messages
 */
export declare function getKeepUpdate(message: WAMessage, me: Pick<Contact, 'id' | 'lid'>, previous?: KeepUpdate): KeepUpdate | undefined;
/** Seven days in seconds. Pass this as `time` to pin for WhatsApp Web's default duration. */
export declare const WEB_PIN_DURATION = 604800;
/** A change to the pin on a message. Keep the latest change even after a pin expires. */
export type PinUpdate = ParentUpdate & {
    /** Whether this pins or unpins the original message. */
    action: 'pin' | 'unpin';
    /** The duration sent with the pin, in seconds. Zero for an unpin. */
    duration: number;
    /** When the pin expires, in Unix seconds. Absent for unpins. */
    expiresAt?: number;
};
/**
 * Reads a pin or unpin. As with keeps, compare `key` with the message you stored. A timed pin expires after `expiresAt`, even when no unpin arrives.
 *
 * @param message - the message carrying the change
 * @param me - your account, including its LID when available
 * @param previous - the last change for the same message, to ignore older changes
 * @returns the change to apply, or `undefined` for unrelated, invalid or superseded messages
 */
export declare function getPinUpdate(message: WAMessage, me: Pick<Contact, 'id' | 'lid'>, previous?: PinUpdate): PinUpdate | undefined;
export {};
