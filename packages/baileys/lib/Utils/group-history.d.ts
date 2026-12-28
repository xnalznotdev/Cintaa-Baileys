import { proto } from 'protococktail';
import type { PollAddOptionMessage, WAMessage, WAMessageKey } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
import { type MediaDownloadOptions } from './messages-media.js';
/** The MIME type of the encrypted bundle (WAWebMessageHistoryValidation) */
export declare const GROUP_HISTORY_MIMETYPE = "application/protobuf";
/** ABProp group_history_message_count_limit */
export declare const GROUP_HISTORY_MESSAGE_COUNT_LIMIT = 100;
/** ABProp group_history_messages_time_limit_secs: senders only share the last 30 days */
export declare const GROUP_HISTORY_TIME_LIMIT_SECONDS: number;
/** ABProp group_history_messages_time_limit_receiver_enforcement_secs (45 days); receivers drop `t + 2 * limit < now` */
export declare const GROUP_HISTORY_RECEIVER_TIME_LIMIT_SECONDS: number;
/** ABProp group_history_bundle_time_limit_receiver_enforcement_secs: a bundle is only imported within 14 days */
export declare const GROUP_HISTORY_BUNDLE_TIME_LIMIT_SECONDS: number;
/**
 * Largest encrypted bundle a receiver downloads. WA Web sets no explicit cap; a bundle holds at most
 * 100 messages plus pins and comments, so this leaves ample room while bounding memory.
 */
export declare const GROUP_HISTORY_MAX_DOWNLOAD_BYTES: number;
/**
 * Most records (messages, lists, list entries, comments, pins, theme) a receiver decodes from one bundle.
 * A sender bundles at most 100 messages and one pin; this leaves room for comments and poll options.
 */
export declare const GROUP_HISTORY_MAX_RECORDS = 5000;
/** Largest inflated bundle a receiver decodes, so a small zlib payload cannot expand without bound */
export declare const GROUP_HISTORY_MAX_INFLATED_BYTES: number;
/** one `UnCountedAssociatedMessageList` of a bundle (WAWebProtobufsGroupHistory.pb) */
/** A message in a bundle. */
export type GroupHistoryMessage = proto.IWebMessageInfo & {
    /** An option that someone added to a poll. The generated protobuf types don't have this field yet. */
    pollAddOption?: PollAddOptionMessage;
};
/**
 * Messages that belong to another message, such as the options people added to a poll.
 * `UnCountedAssociatedMessageList` in WhatsApp's protobufs.
 */
export type GroupHistoryAssociatedMessageList = {
    /** The messages. */
    messages: GroupHistoryMessage[];
    /** The message they belong to. */
    parentMessage?: proto.IMessageKey;
    /** How they belong to it. */
    associationType?: proto.MessageAssociation.AssociationType;
};
/**
 * The plaintext of a group history bundle, `GroupHistory` in WAWebProtobufsGroupHistory.pb.
 * protococktail does not ship this message yet, so it is coded by hand here.
 */
export type GroupHistory = {
    /** Messages in the time window, newest first. */
    messages: proto.IWebMessageInfo[];
    /** Messages that belong to others, such as added poll options. */
    uncountedAssociatedMessageLists?: GroupHistoryAssociatedMessageList[];
    /** Comments on messages. */
    commentMessages?: proto.IWebMessageInfo[];
    /** Pinned messages older than the window. */
    outOfWindowPinnedMessages?: proto.IWebMessageInfo[];
    /** The message that set the chat's theme. */
    themeMessage?: proto.IWebMessageInfo;
};
/**
 * Encodes an option added to a poll as a protobuf.
 *
 * @param message - the added option
 * @returns the bytes
 */
export declare const encodePollAddOptionMessage: ({ pollCreationMessageKey, addOption, metadata }: PollAddOptionMessage) => Buffer<ArrayBuffer>;
/**
 * Build the encrypted add-option addon for an existing poll. The plaintext is a
 * `Message` carrying `pollAddOptionMessage` (field 121),
 * encrypted under the poll's message secret like WA Web `WAWebAddonEncryption`.
 *
 * @param key - the poll
 * @param optionName - the text of the new option
 * @param messageSecret - the poll's `messageContextInfo.messageSecret`
 * @param originalSender - who made the poll
 * @param addonSender - your own JID
 * @returns the message content
 * @throws `Boom` 400 if the poll's ID or the text is missing
 */
export declare const buildPollAddOptionMessage: (key: WAMessageKey, optionName: string, messageSecret: Uint8Array, originalSender: string, addonSender: string) => proto.IMessage;
/**
 * The `<meta>` node an add-option stanza carries next to its `<enc>` children.
 * Derived from the message itself so a transport retry resending the stored
 * message is marked the same way as the first send.
 *
 * @param message - the message
 * @returns the node, or `undefined` if the message doesn't add an option
 */
export declare const getPollAddOptionMetaNode: (message: proto.IMessage | null | undefined) => BinaryNode | undefined;
/**
 * Decodes an option added to a poll.
 *
 * @param bytes - the protobuf
 * @returns the added option
 */
export declare const decodePollAddOptionMessage: (bytes: Uint8Array) => PollAddOptionMessage;
/**
 * Encodes a `GroupHistory` message (before compression)
 *
 * @param history - the messages
 * @returns the bytes
 */
export declare const encodeGroupHistory: (history: GroupHistory) => Uint8Array;
/**
 * Decodes a `GroupHistory` message (after decompression); unknown fields are skipped
 *
 * @param bytes - the protobuf
 * @returns the messages
 */
export declare const decodeGroupHistory: (bytes: Uint8Array) => GroupHistory;
/**
 * Compresses an encoded bundle with zlib, like WhatsApp Web.
 *
 * @param bytes - the encoded bundle
 * @returns the compressed bytes
 */
export declare const compressGroupHistory: (bytes: Uint8Array) => NonSharedBuffer;
/**
 * Decompresses a bundle.
 *
 * @param bytes - the compressed bundle
 * @param maxOutputLength - the largest size to accept, in bytes
 * @returns the encoded bundle
 * @throws `Boom` 413 if it is larger
 */
export declare const decompressGroupHistory: (bytes: Uint8Array, maxOutputLength?: number) => NonSharedBuffer;
/**
 * Whether a disappearing message has expired by `now`. The timer comes from the message info
 * (`ephemeralDuration`, `ephemeralStartTimestamp`) or, for messages generated locally, from the
 * content's `contextInfo.expiration` counted from the message timestamp.
 *
 * @param msg - the message
 * @param now - the time, in Unix seconds
 * @returns whether it has expired. `false` for a message that was kept
 */
export declare const isExpiredDisappearingMessage: (msg: Pick<WAMessage, "message" | "messageTimestamp" | "ephemeralDuration" | "ephemeralStartTimestamp" | "keepInChat">, now: number) => boolean;
/**
 * Whether a message type can go into a bundle.
 * Mirrors WAWebGroupHistorySupportedMessageTypesUtil: chat, image, audio, ptt, ptv, video,
 * vcard, location, document, multi_vcard, revoked, sticker, groups_v4_invite, poll creation,
 * poll update, event creation, event response and album.
 *
 * @param msg - the message
 * @returns whether it can be shared. `false` for view-once media and group statuses
 */
export declare const isGroupHistoryShareableMessage: (msg: Pick<WAMessage, "message" | "messageStubType"> & Partial<Pick<WAMessage, "isGroupStatus" | "statusKind">>) => boolean;
/** Which messages to share with a new member. */
export type SelectGroupHistoryOptions = {
    /** Unix seconds, defaults to now. */
    now?: number;
    /** Defaults to 100. */
    limit?: number;
    /** Defaults to 30 days. */
    timeLimitSeconds?: number;
};
/**
 * Picks the messages WA Web would put in a bundle (WAWebRetrieveMessagesForBundle):
 * same group, a shareable type, not older than the time window, not failed, not an
 * expired disappearing message. Returns them newest first, at most `limit` (capped at 100).
 *
 * @param groupJid - the group
 * @param messages - your stored messages
 * @param options - how many messages, and how old they may be
 * @returns the messages
 */
export declare const selectGroupHistoryMessages: (groupJid: string, messages: WAMessage[], { now, limit, timeLimitSeconds }?: SelectGroupHistoryOptions) => WAMessage[];
/** ABProp pinned_messages_m2_pin_max: how many current pins WA Web looks at */
export declare const GROUP_HISTORY_PIN_LIMIT = 1;
/**
 * Picks the pinned messages WA Web adds as `outOfWindowPinnedMessages`
 * (WAWebRetrieveOutOfWindowPinsForBundle): of the most recent `limit` pins, those not
 * already in the bundle, older than the time window, of a shareable type and not media
 * (image, video, audio, voice note, video note, document, sticker).
 * `pinned` are the messages currently pinned in the group, most recently pinned first.
 *
 * @param groupJid - the group
 * @param pinned - the pinned messages, last pinned first
 * @param inWindow - the messages already in the bundle
 * @param options - how many pins to look at, and how old they must be
 * @returns the messages to add
 */
export declare const selectOutOfWindowPinnedMessages: (groupJid: string, pinned: WAMessage[], inWindow: WAMessage[], { now, timeLimitSeconds, limit }?: Omit<SelectGroupHistoryOptions, "limit"> & {
    limit?: number;
}) => WAMessage[];
/**
 * Groups poll add-option messages into `uncountedAssociatedMessageLists`, one list per poll,
 * with association type POLL_ADD_OPTION. Only options of polls in `shared` are kept.
 * Each message needs `pollAddOption` and `messageContextInfo.messageAssociation.parentMessageKey`.
 *
 * @param shared - the messages in the bundle
 * @param pollAddOptions - the messages that added an option
 * @param now - the time, in Unix seconds
 * @returns one list per poll
 */
export declare const buildPollAddOptionLists: (shared: WAMessage[], pollAddOptions: WAMessage[], now?: number) => GroupHistoryAssociatedMessageList[];
/**
 * Converts a stored message into the `WebMessageInfo` WA Web puts in a bundle.
 * Only the fields WAWebMessagePluginGenerateWebMessageInfo writes are kept, so
 * receipts and other local state are not shared.
 *
 * @param msg - the stored message
 * @returns the message for the bundle
 */
export declare const toGroupHistoryWebMessageInfo: (msg: WAMessage) => proto.IWebMessageInfo;
/**
 * Checks that a bundle message has all it needs, like WhatsApp Web (`WAWebMessageHistoryValidation`).
 *
 * @param bundle - the bundle message
 * @throws `Boom` 400 if something is missing or wrong
 */
export declare const validateMessageHistoryBundle: (bundle: proto.Message.IMessageHistoryBundle) => void;
/**
 * Checks the metadata of a bundle or its notice, like WhatsApp Web (`WAWebMessageHistoryValidation`).
 *
 * @param metadata - the metadata
 * @throws `Boom` 400 if something is missing or wrong
 */
export declare const validateMessageHistoryMetadata: (metadata: proto.Message.IMessageHistoryMetadata | null | undefined) => void;
/**
 * Tells whether a bundle was shared with you.
 *
 * @param metadata - the bundle's metadata
 * @param meIds - your own JIDs
 * @returns whether you are one of the receivers
 */
export declare const isGroupHistoryReceiver: (metadata: proto.Message.IMessageHistoryMetadata | null | undefined, meIds: (string | undefined | null)[]) => boolean;
/**
 * Downloads, decrypts and decodes a bundle.
 *
 * @param bundle - the bundle message
 * @param opts - options for the download
 * @returns the messages
 * @throws `Boom` 400 if the bundle is invalid, or 413 if it is too large
 */
export declare const downloadGroupHistoryBundle: (bundle: proto.Message.IMessageHistoryBundle, opts?: MediaDownloadOptions) => Promise<GroupHistory>;
/** Who you are, and what time it is. */
export type ProcessGroupHistoryOptions = {
    /** My PN jid (`creds.me.id`). */
    meId: string;
    /** My LID (`creds.me.lid`). */
    meLid?: string;
    /** Unix seconds, defaults to now. */
    now?: number;
};
/**
 * Turns a decoded bundle into messages of the group, the way WAWebGroupHistoryBundleProcessor does:
 * - the remote jid is always the bundle's group;
 * - a message the bundle sender sent (`fromMe` in the bundle) gets `participant` = bundle sender;
 * - other messages keep their participant and are `fromMe` when the participant is me;
 * - expired disappearing messages and messages older than twice the receiver window are dropped;
 * - each message gets `groupHistoryIndividualMessageInfo.bundleMessageKey` = the bundle's key.
 *
 * Messages, out-of-window pins, comments and the theme message are all returned.
 *
 * @param bundleMessage - the message that carried the bundle
 * @param history - the decoded bundle
 * @param options - who you are
 * @returns the messages
 * @throws `Boom` 400 if the bundle isn't from a group or has no sender
 */
export declare const processGroupHistoryBundle: (bundleMessage: Pick<WAMessage, "key" | "participant">, history: GroupHistory, { meId, meLid, now }: ProcessGroupHistoryOptions) => WAMessage[];
/** One entry of a bundle's `<reporting>` node. */
export type GroupHistoryReportingToken = {
    /** Id of the bundled message. */
    stanzaId: string;
    /** 16-byte token, absent when the message has no reporting content. */
    reportingToken?: Uint8Array;
    /** The version of the token. */
    version?: number;
};
/**
 * Reporting tokens for the messages of a bundle, as WAWebGroupHistoryReportingTokenGenerator builds them:
 * for each bundled message, HMAC-SHA256 (16 bytes) over its reporting content with a key derived from
 * the bundle's messageSecret, the bundled message id, my LID user jid and the group jid.
 * `encodedHistory` is the uncompressed `GroupHistory` exactly as it goes into the bundle.
 *
 * @param encodedHistory - the encoded bundle
 * @param bundleMessageSecret - the bundle's `messageSecret`
 * @param senderJid - your own LID
 * @param groupJid - the group
 * @returns one entry per message
 */
export declare const generateGroupHistoryReportingTokens: (encodedHistory: Uint8Array, bundleMessageSecret: Uint8Array, senderJid: string, groupJid: string) => GroupHistoryReportingToken[];
/**
 * Builds the `<reporting>` node of a bundle, like WhatsApp Web (`WAWebGroupHistoryReportingTokenUtils`).
 *
 * @param tokens - the reporting tokens
 * @returns the node, or `undefined` if there are no tokens
 */
export declare const buildGroupHistoryReportingNode: (tokens: GroupHistoryReportingToken[]) => BinaryNode | undefined;
