import { proto } from 'protococktail';
import type { WAMessageKey } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
/** WAWebScheduledMsgConstants.SCHEDULED_MSG_REVEAL_KEY_RETENTION_DAYS, in seconds */
export declare const SCHEDULED_MESSAGE_RETENTION_SECONDS: number;
/** `<meta type="scheduled_message">` on a message stanza. */
export type ScheduledMessageMeta = {
    /** When the message is scheduled to go out, in unix seconds. */
    scheduledTimestamp: number;
    /** The ID of the key that decrypts the message. */
    revealKeyId: string;
    /** The 32-byte reveal key. Only sent for messages you scheduled from your phone. */
    revealKey?: Uint8Array;
};
/**
 * Reads `<meta type="scheduled_message" st><key rkid>32 bytes</key></meta>` from a message stanza.
 * Follows the deliver parser in WASmaxMessageDeliverRegularRPC: the key must be exactly 32 raw bytes.
 *
 * @param stanza - the message stanza
 * @returns the schedule, or `undefined` if the message isn't scheduled
 */
export declare const parseScheduledMessageMeta: (stanza: BinaryNode) => ScheduledMessageMeta | undefined;
/**
 * Decodes the key in the notification that a scheduled message was sent.
 *
 * @param rk - the key, as URL-safe base64
 * @returns the key, or `undefined` if it is invalid
 */
export declare const decodeScheduledMessageRevealKey: (rk: string) => Uint8Array | undefined;
/**
 * Decrypts a scheduled message (`conditionalRevealMessage`) with its 32-byte reveal key.
 *
 * Mirrors WA Web: AES-256-GCM with a 12-byte IV and no additional data (WAWebScheduledMsgCrypto).
 * The decrypted message is unwrapped from `associatedChildMessage` keeping its `messageContextInfo`
 * (WAWebScheduledMsgDecryptInnerProto), and gets the outer message's `messageSecret` when it has none
 * (WAWebConditionalRevealPreProcessor), so reactions, poll votes and edits on it can be decrypted.
 *
 * `conditionalRevealMessage`
 *
 * @param message - the encrypted message
 * @param revealKey - the key
 * @param outerMessageSecret - `messageContextInfo.messageSecret` of the message that carried it
 * @returns the message
 * @throws `Error` if something is missing or the key is wrong
 */
export declare const decryptConditionalRevealMessage: (message: proto.Message.IConditionalRevealMessage, revealKey: Uint8Array, outerMessageSecret?: Uint8Array | null) => proto.IMessage;
/** A scheduled message whose reveal key has not arrived yet, kept in `scheduledMessageCache`. */
export type PendingScheduledMessage = {
    /** The message. */
    key: WAMessageKey;
    /** The sender's name. */
    pushName?: string | null;
    /** The sender's verified business name. */
    verifiedBizName?: string | null;
    /** In base64. */
    encIv: string;
    /** In base64. */
    encPayload: string;
    /** In base64. */
    outerMessageSecret?: string;
    /** base64; only for messages you scheduled from your phone. */
    revealKey?: string;
    /** When it goes out, in Unix seconds. */
    scheduledTimestamp: number;
};
/**
 * Where `scheduledMessageCache` keeps a message that waits for its key.
 *
 * @param revealKeyId - the key's ID
 * @returns the cache key
 */
export declare const pendingScheduledMessageCacheKey: (revealKeyId: string) => string;
/**
 * Where `scheduledMessageCache` keeps a key that came before its message.
 *
 * @param revealKeyId - the key's ID
 * @returns the cache key
 */
export declare const orphanRevealKeyCacheKey: (revealKeyId: string) => string;
/**
 * Where `scheduledMessageCache` keeps the key ID of a message you scheduled.
 *
 * @param chatJid - the chat
 * @param messageId - the message's ID
 * @returns the cache key
 */
export declare const sentScheduledMessageCacheKey: (chatJid: string, messageId: string) => string;
/**
 * Where `scheduledMessageCache` keeps that a message was unscheduled while its key may still come.
 *
 * @param revealKeyId - the key's ID
 * @returns the cache key
 */
export declare const cancelledScheduledMessageCacheKey: (revealKeyId: string) => string;
/** WA Web's NACK code when a chat already has as many scheduled messages as the server allows */
export declare const SCHEDULED_MESSAGE_LIMIT_NACK_CODE = 419;
/**
 * Tells why a message can't be scheduled. WhatsApp takes text, and one image or video that isn't view once.
 *
 * @param message - the content
 * @returns the reason, or `undefined` if it can be scheduled
 */
export declare const getUnschedulableReason: (message: proto.IMessage | null | undefined) => string | undefined;
/**
 * Encrypts a message for scheduling, like WhatsApp Web (`WAWebScheduledMsgSenderJob`). Adds a `messageSecret` if
 * it has none.
 *
 * @param message - the content
 * @returns the message to send in `wrapped`, and the key and its ID
 */
export declare const encryptScheduledMessage: (message: proto.IMessage) => {
    revealKey: Uint8Array<ArrayBuffer>;
    revealKeyId: `${string}-${string}-${string}-${string}-${string}`;
    encIv: Uint8Array<ArrayBuffer>;
    encPayload: Uint8Array<ArrayBuffer>;
    messageSecret: Uint8Array<ArrayBufferLike>;
    wrapped: proto.IMessage;
};
/**
 * Builds the `<meta>` node that schedules or unschedules a message.
 *
 * @param revealKeyId - the key's ID
 * @param schedule - when to send it, and the key. Leave it out to unschedule
 * @returns the node
 */
export declare const buildScheduledMessageMetaNode: (revealKeyId: string, schedule?: {
    scheduledTimestamp: number;
    revealKey: Uint8Array;
}) => BinaryNode;
