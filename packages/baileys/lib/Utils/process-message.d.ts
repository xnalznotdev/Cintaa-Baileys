import { proto } from 'protococktail';
import type { AuthenticationCreds, CacheStore, CoreEventSink, MessageUpsertType, SignalKeyStoreWithTransaction, SignalRepositoryWithLIDStore, SocketConfig, WAMessage, WAMessageKey } from '../Types/index.js';
import type { ILogger } from './logger.js';
import type { MessageSecretStore } from './message-secret-store.js';
type ProcessMessageContext = {
    shouldProcessHistoryMsg: boolean;
    placeholderResendCache?: CacheStore;
    /**
     * Optional cache used to dedupe redelivered messages. When supplied
     * with a (msgId, chat, sender) key set, `processMessage` short-circuits a second
     * processing pass — preventing double `messages.upsert` emission, double
     * history-record append, double `migrateSession`, and double tc-token
     * index writes.
     *
     * Callers should pre-populate this cache (typically a `NodeCache` with a
     * TTL longer than typical retry windows but shorter than minutes) on the
     * receive pipeline. Pass `undefined` to opt out (legacy behavior).
     */
    processedMessageCache?: CacheStore;
    /** key that the caller already claimed, processMessage then skips its own claim and releases this key when it fails */
    claimedKey?: string;
    creds: AuthenticationCreds;
    keyStore: SignalKeyStoreWithTransaction;
    ev: CoreEventSink;
    logger?: ILogger;
    options: RequestInit;
    signalRepository: SignalRepositoryWithLIDStore;
    getMessage: SocketConfig['getMessage'];
    /** Checks messages the phone resends, which don't go through the receive handler. */
    isBlockedNonAdminMessage?: (message: WAMessage) => Promise<boolean>;
    /**
     * Optional getter for the per-socket `media_conn` CDN host. When
     * provided, history-sync downloads route through it; otherwise they
     * fall back to `DEF_MEDIA_HOST` and may 400 in regions WhatsApp
     * shards to a non-default CDN.
     */
    getMediaHost?: () => string;
    /** upsert type of the message being processed; decrypted comments are upserted with it */
    upsertType?: MessageUpsertType;
    /**
     * Where message secrets are stored. When set, the secret of the processed
     * message and of history sync messages is stored, and addons look their
     * parent up here before `getMessage`.
     */
    messageSecretStore?: MessageSecretStore;
};
/**
 * Makes the JIDs in a received message uniform: removes device numbers, and corrects the keys in reactions and
 * votes to your point of view. Changes the message itself.
 *
 * @param message - the message
 * @param meId - your own JID
 * @param meLid - your own LID
 */
export declare const cleanMessage: (message: WAMessage, meId: string, meLid: string) => void;
/**
 * Tells whether a message shows up in the chat, unlike reactions, poll votes and technical messages.
 *
 * @param message - the message
 * @returns whether it does
 */
export declare const isRealMessage: (message: WAMessage) => boolean;
/**
 * Tells whether a message counts as unread.
 *
 * @param message - the message
 * @returns `true` for other people's messages, except notices such as "joined the group"
 */
export declare const shouldIncrementChatUnread: (message: WAMessage) => boolean;
/**
 * Finds the chat a message belongs to: `remoteJid`, or the sender if they sent it through a broadcast list.
 *
 * @param key - the message's key
 * @returns the chat's JID
 * @throws `Boom` if the key is incomplete
 */
export declare const getChatId: ({ remoteJid, participant, fromMe }: WAMessageKey) => string;
type PollContext = {
    /** normalised jid of the person that created the poll */
    pollCreatorJid: string;
    /** ID of the poll creation message */
    pollMsgId: string;
    /** poll creation message enc key */
    pollEncKey: Uint8Array;
    /** jid of the person that voted */
    voterJid: string;
};
type EventContext = {
    /** normalised jid of the person that created the event */
    eventCreatorJid: string;
    /** ID of the event creation message */
    eventMsgId: string;
    /** event creation message enc key */
    eventEncKey: Uint8Array;
    /** jid of the person that responded */
    responderJid: string;
};
/**
 * Decrypt a poll vote
 * @param vote encrypted vote
 * @param ctx additional info about the poll required for decryption
 * @returns list of SHA256 options
 *
 * Votes are decrypted on receive now; `decryptMessageAddon` also tries every LID/PN form
 */
export declare function decryptPollVote({ encPayload, encIv }: proto.Message.IPollEncValue, { pollCreatorJid, pollMsgId, pollEncKey, voterJid }: PollContext): proto.Message.PollVoteMessage;
/**
 * Decrypt an event response
 * @param response encrypted event response
 * @param ctx additional info about the event required for decryption
 * @returns event response message
 *
 * Answers are decrypted on receive now; `decryptMessageAddon` also tries every LID/PN form
 */
export declare function decryptEventResponse({ encPayload, encIv }: proto.Message.IPollEncValue, { eventCreatorJid, eventMsgId, eventEncKey, responderJid }: EventContext): proto.Message.EventResponseMessage;
declare const processMessage: (message: WAMessage, { shouldProcessHistoryMsg, placeholderResendCache, processedMessageCache, claimedKey, ev, creds, signalRepository, keyStore, logger, options, getMessage, getMediaHost, upsertType, messageSecretStore, isBlockedNonAdminMessage }: ProcessMessageContext) => Promise<void>;
export default processMessage;
