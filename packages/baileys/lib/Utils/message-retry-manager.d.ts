import type { proto } from 'protococktail';
import type { RecentMessageCacheOptions } from '../Types/Socket.js';
import type { ILogger } from './logger.js';
/**
 * Default number of sent messages kept in memory for retry receipts. Matches
 * whatsmeow's `recentMessagesSize` ring.
 */
export declare const DEFAULT_RECENT_MESSAGE_CACHE_SIZE = 256;
/** Which sent message it is. */
export interface RecentMessageKey {
    /** The chat. */
    to: string;
    /** The message's ID. */
    id: string;
}
/** A sent message, kept so it can be sent again. */
export interface RecentMessage {
    /** Its content. */
    message: proto.IMessage;
    /** When it was stored, in milliseconds. */
    timestamp: number;
    /** The original send was flagged as a group status; unwrapped addons need it to resend the flag. */
    groupStatus?: boolean;
}
/** When each device's session was last made anew, in milliseconds, by JID. */
export interface SessionRecreateHistory {
    [jid: string]: number;
}
/** How often each message was tried again, by message ID. */
export interface RetryCounter {
    [messageId: string]: number;
}
/** The timers of requests to your phone, by message ID. */
export type PendingPhoneRequest = Record<string, ReturnType<typeof setTimeout>>;
/** How many retries there were. */
export interface RetryStatistics {
    /** All of them. */
    totalRetries: number;
    /** The ones that worked. */
    successfulRetries: number;
    /** The ones that failed. */
    failedRetries: number;
    /** The ones for files. */
    mediaRetries: number;
    /** How often a session was made anew. */
    sessionRecreations: number;
    /** How often your phone was asked for a message. */
    phoneRequests: number;
}
/** Why a device asks for a message again. The codes are WhatsApp Web's. */
export declare enum RetryReason {
    /** Anything else. */
    UnknownError = 0,
    /** There is no session with the sender. */
    SignalErrorNoSession = 1,
    /** A key is invalid. */
    SignalErrorInvalidKey = 2,
    /** A pre-key wasn't found. */
    SignalErrorInvalidKeyId = 3,
    /** MAC verification failed - most common cause of decryption failures. */
    SignalErrorInvalidMessage = 4,
    /** A signature is wrong. */
    SignalErrorInvalidSignature = 5,
    /** The message is too far ahead of the session. */
    SignalErrorFutureMessage = 6,
    /** Explicit MAC failure - session is definitely out of sync. */
    SignalErrorBadMac = 7,
    /** The session is invalid. */
    SignalErrorInvalidSession = 8,
    /** The message's key is invalid. */
    SignalErrorInvalidMsgKey = 9,
    /** The disappearing timer of a broadcast is wrong. */
    BadBroadcastEphemeralSetting = 10,
    /** The message is from an unknown linked device and has no pre-key. */
    UnknownCompanionNoPrekey = 11,
    /** The linked device's identity couldn't be checked. */
    AdvFailure = 12,
    /** WhatsApp Web's code for a delayed status deletion. */
    StatusRevokeDelay = 13
}
/**
 * Keeps the messages you sent for a while, so they can be sent again when a device asks. The socket makes one when
 * `enableRecentMessageCache` is on.
 */
export declare class MessageRetryManager {
    private logger;
    private readonly groupCache?;
    private cleared;
    private recentMessagesMap;
    private messageKeyIndex;
    private sessionRecreateHistory;
    private retryCounters;
    private baseKeys;
    /**
     * Chat and message IDs of messages sent as group status addons. Kept separately so retries can still
     * carry `is_group_status` after the cached payload is evicted.
     */
    private groupStatusIds;
    private pendingPhoneRequests;
    private readonly maxMsgRetryCount;
    private statistics;
    constructor(logger: ILogger, maxMsgRetryCount: number, recentMessageCache?: RecentMessageCacheOptions);
    /**
     * Add a recent message to the cache for retry handling
     */
    addRecentMessage(to: string, id: string, message: proto.IMessage, options?: {
        groupStatus?: boolean;
    }): void;
    /**
     * Drop a message from the cache, e.g. once it is revoked, so a later retry
     * receipt cannot resend its content
     */
    deleteRecentMessage(to: string, id: string): void;
    /**
     * Get a recent message from the cache
     */
    getRecentMessage(to: string, id: string): RecentMessage | undefined;
    /** True when the message was sent as a group status, even after its cache entry was removed. */
    isGroupStatusMessage(to: string, id: string): boolean;
    /**
     * Check if a session should be recreated based on retry count, history, and error code.
     * MAC errors (codes 4 and 7) trigger immediate session recreation regardless of timeout.
     */
    shouldRecreateSession(jid: string, hasSession: boolean, errorCode?: RetryReason): {
        reason: string;
        recreate: boolean;
    };
    /**
     * Parse error code from retry receipt's retry node.
     * Returns undefined if no error code is present.
     */
    parseRetryErrorCode(errorAttr: string | undefined): RetryReason | undefined;
    /**
     * Check if an error code indicates a MAC failure
     */
    isMacError(errorCode: RetryReason | undefined): boolean;
    /**
     * Increment retry counter for a message
     */
    incrementRetryCount(messageId: string): number;
    /**
     * Get retry count for a message
     */
    getRetryCount(messageId: string): number;
    /** Restore a persisted retry count, without lowering the in-memory one. */
    restoreRetryCount(messageId: string, retryCount: number): void;
    /**
     * Check if message has exceeded maximum retry attempts
     */
    hasExceededMaxRetries(messageId: string): boolean;
    /**
     * Atomic check-and-increment: returns `{ proceed: true, count }` if the
     * retry attempt is allowed (and the counter was incremented), or
     * `{ proceed: false, count }` if the message is already at or past the
     * retry limit. JavaScript's single-threaded execution model means the
     * read+increment happens within one sync block — no external await can
     * interleave. Prefer this over calling `hasExceededMaxRetries` followed
     * by `incrementRetryCount` separately.
     */
    tryIncrement(messageId: string): {
        proceed: boolean;
        count: number;
    };
    /**
     * Mark retry as successful
     */
    markRetrySuccess(messageId: string, destination?: string): void;
    /**
     * Mark retry as failed. The counter stays until it expires, so that another delivery
     * of the same message does not start over. A pending phone request stays too: the phone
     * can still have a message its sender no longer resends.
     */
    markRetryFailed(messageId: string): void;
    /**
     * Schedule a phone request with delay
     */
    schedulePhoneRequest(messageId: string, callback: () => void, delay?: number): void;
    /**
     * Cancel pending phone request
     */
    cancelPendingPhoneRequest(messageId: string): void;
    /**
     * Forgets this socket's messages and counters, and cancels waiting requests to the phone. Group messages shared
     * through `groupReconnectScope` stay for the next socket.
     */
    clear(): void;
    /**
     * Remembers the key of a device's session when it asks for a message again.
     *
     * @param addr - the device's Signal address
     * @param msgId - the message's ID
     * @param baseKey - the session's base key
     */
    saveBaseKey(addr: string, msgId: string, baseKey: Uint8Array): void;
    /**
     * Tells whether a device still has the session it had when it last asked for the message.
     *
     * @param addr - the device's Signal address
     * @param msgId - the message's ID
     * @param baseKey - the session's base key
     * @returns whether it is the same
     */
    hasSameBaseKey(addr: string, msgId: string, baseKey: Uint8Array): boolean;
    /**
     * Forgets the key saved with `saveBaseKey()`.
     *
     * @param addr - the device's Signal address
     * @param msgId - the message's ID
     */
    deleteBaseKey(addr: string, msgId: string): void;
    private keyToString;
    /** Shared group messages are left alone: a bare ID does not say which chat or direction it belongs to */
    private removeRecentMessage;
}
