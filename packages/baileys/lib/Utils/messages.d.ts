import { proto } from 'protococktail';
import { type Transform } from 'stream';
import type { AnyMediaMessageContent, AnyMessageContent, ForwardInfo, MessageContentGenerationOptions, MessageGenerationOptions, MessageGenerationOptionsFromContent, MessageUserReceipt, PollAddOptionMessage, StickerReaction, WAMessage, WAMessageContent, WAMessageKey } from '../Types/index.js';
import type { ILogger } from './logger.js';
import { type MediaDownloadOptions } from './messages-media.js';
type ExtractByKey<T, K extends PropertyKey> = T extends Record<K, any> ? T : never;
/**
 * Uses a regex to test whether the string contains a URL, and returns the URL if it does.
 * @param text eg. hello https://google.com
 * @returns the URL, eg. https://google.com
 */
export declare const extractUrlFromText: (text: string) => string | undefined;
/**
 * Makes a preview for the first link in a text.
 *
 * @param text - the text
 * @param getUrlInfo - makes the preview
 * @param logger - gets a warning when it fails
 * @returns the preview, or `undefined` if there is no link or it failed
 */
export declare const generateLinkPreviewIfRequired: (text: string, getUrlInfo: MessageGenerationOptions["getUrlInfo"], logger: MessageGenerationOptions["logger"]) => Promise<import("../index.js").WAUrlInfo | undefined>;
/**
 * Encrypts and uploads an image, video, audio, sticker or file.
 *
 * @param message - the media, as you would pass it to `sendMessage()`
 * @param options - how to upload it, and more
 * @returns the message content with the uploaded media
 */
export declare const prepareWAMessageMedia: (message: AnyMediaMessageContent, options: MessageContentGenerationOptions) => Promise<proto.Message>;
/**
 * Builds the message that turns disappearing messages on or off in a chat.
 *
 * @param ephemeralExpiration - how long messages last, in seconds; `0` turns it off
 * @returns the message content
 */
export declare const prepareDisappearingMessageSettingContent: (ephemeralExpiration?: number) => proto.Message;
/**
 * Tells whether the WhatsApp apps let people forward a message, and how a copy is shown.
 * `sendMessage` with `forward` does not check this. Call it first if you want to follow the same rules.
 *
 * @param message - the message to forward
 * @param forceForward - show it as forwarded even if you wrote it
 * @returns whether it can be forwarded, and its forwarding score
 */
export declare const getForwardInfo: (message: WAMessage, forceForward?: boolean) => ForwardInfo;
/**
 * Copies a message so it can be forwarded.
 * It copies every kind of message. `getForwardInfo` tells whether the WhatsApp apps would forward it.
 *
 * @param message - the message
 * @param forceForward - show it as forwarded even if you wrote it
 * @returns the message content
 * @throws `Boom` 400 if the message has no content
 */
export declare const generateForwardMessageContent: (message: WAMessage, forceForward?: boolean) => proto.Message;
/**
 * Tells whether content for `sendMessage()` has a field that is set, and narrows its type.
 *
 * @param message - the content
 * @param key - the field
 * @returns whether the field is set
 */
export declare const hasNonNullishProperty: <K extends PropertyKey>(message: AnyMessageContent, key: K) => message is ExtractByKey<AnyMessageContent, K>;
/**
 * Turns what you pass to `sendMessage()` into WhatsApp's own format. Uploads media on the way.
 *
 * @param message - the content
 * @param options - how to upload media, make link previews, and more
 * @returns the message content
 */
export declare const generateWAMessageContent: (message: AnyMessageContent, options: MessageContentGenerationOptions) => Promise<proto.Message>;
/**
 * Reads a sticker someone reacted with. It arrives in `messages.upsert`, like any other sticker.
 *
 * @param message - the content of a message
 * @returns the sticker and the key of the message it reacts to, or `undefined` for anything else
 */
export declare const getStickerReaction: (message: WAMessageContent | null | undefined) => StickerReaction | undefined;
/**
 * Builds a full message from content that is already in WhatsApp's format: adds the key, the time and the quote.
 *
 * @param jid - the chat
 * @param message - the content. Quotes and timers are written into this object
 * @param options - your JID, the quote and other settings
 * @returns the message, ready for `relayMessage()`
 */
export declare const generateWAMessageFromContent: (jid: string, message: WAMessageContent, options: MessageGenerationOptionsFromContent) => WAMessage;
/**
 * Builds a full message without sending it. Uploads media on the way.
 *
 * @param jid - the chat
 * @param content - the content, as you would pass it to `sendMessage()`
 * @param options - your JID, how to upload media, the quote and other settings
 * @returns the message, ready for `relayMessage()`
 */
export declare const generateWAMessage: (jid: string, content: AnyMessageContent, options: MessageGenerationOptions) => Promise<WAMessage>;
/**
 * Tells what kind of message it is.
 *
 * @param content - the content
 * @returns the name of the field that is set, for example `'imageMessage'`
 */
export declare const getContentType: (content: proto.IMessage | undefined) => keyof proto.IMessage | undefined;
/**
 * Takes a message out of its wrappers, such as those of disappearing and view-once messages.
 *
 * @param content - the content
 * @returns the content inside
 */
export declare const normalizeMessageContent: (content: WAMessageContent | null | undefined) => WAMessageContent | undefined;
/**
 * Finds the actual content of a message. Takes it out of its wrappers, and turns buttons and templates with media
 * into that media, and ones without into text.
 *
 * @param content - the content
 * @returns the content inside
 */
export declare const extractMessageContent: (content: WAMessageContent | undefined | null) => WAMessageContent | undefined;
/**
 * Guesses which app sent a message from how its ID looks.
 *
 * @param id - the message's ID
 * @returns the app
 */
export declare const getDevice: (id: string) => "web" | "unknown" | "android" | "ios" | "desktop";
/**
 * Adds a receipt to a message, or updates the one of the same person. Changes the message itself.
 *
 * @param msg - the message
 * @param receipt - the receipt
 */
export declare const updateMessageWithReceipt: (msg: Pick<WAMessage, "userReceipt">, receipt: MessageUserReceipt) => void;
/**
 * Adds a reaction to a message in place of the same person's earlier one. Changes the message itself.
 *
 * @param msg - the message
 * @param reaction - the reaction; an empty `text` removes it
 */
export declare const updateMessageWithReaction: (msg: Pick<WAMessage, "reactions">, reaction: proto.IReaction) => void;
/**
 * Finds the poll in a message, in any of WhatsApp's poll versions.
 *
 * @param message - the content
 * @returns the poll, or `undefined` if there is none
 */
export declare const getPollCreationMessage: (message: proto.IMessage | null | undefined) => proto.Message.IPollCreationMessage | undefined;
/**
 * Adds an option to a stored poll, unless it is already there. Changes the message itself.
 *
 * @param msg - the poll message
 * @param update - the new option
 */
export declare const updateMessageWithPollAddOption: (msg: Pick<WAMessage, "message">, update: PollAddOptionMessage) => void;
/**
 * Adds a vote to a poll in place of the same person's earlier one. Changes the message itself.
 *
 * @param msg - the poll message
 * @param update - the vote
 */
export declare const updateMessageWithPollUpdate: (msg: Pick<WAMessage, "pollUpdates">, update: proto.IPollUpdate) => void;
/**
 * Adds an answer to an event in place of the same person's earlier one. Changes the message itself.
 *
 * @param msg - the event message
 * @param update - the answer
 */
export declare const updateMessageWithEventResponse: (msg: Pick<WAMessage, "eventResponses">, update: proto.IEventResponse) => void;
type VoteAggregation = {
    name: string;
    voters: string[];
};
/**
 * Aggregates all poll updates in a poll.
 * @param msg the poll creation message
 * @param meId your jid
 * @param addedOptionNames names of options added after creation, if not already merged onto `msg.message`
 * @returns A list of options & their voters
 */
export declare function getAggregateVotesInPollMessage({ message, pollUpdates }: Pick<WAMessage, 'pollUpdates' | 'message'>, meId?: string, addedOptionNames?: string[]): VoteAggregation[];
type ResponseAggregation = {
    response: string;
    responders: string[];
};
/**
 * Aggregates all event responses in an event message.
 * @param msg the event creation message
 * @param meId your jid
 * @returns A list of response types & their responders
 */
export declare function getAggregateResponsesInEventMessage({ eventResponses }: Pick<WAMessage, 'eventResponses'>, meId?: string): ResponseAggregation[];
/**
 * Groups the keys of other people's messages by chat and sender, for sending receipts.
 *
 * @param keys - the messages
 * @returns one entry per chat and sender, with the message IDs
 */
export declare const aggregateMessageKeysNotFromMe: (keys: WAMessageKey[]) => {
    jid: string;
    participant: string | undefined;
    messageIds: string[];
}[];
/** What {@link downloadMediaMessage} needs to recover media that has expired on WhatsApp's servers. */
export type DownloadMediaMessageContext = {
    /** Asks the phone to upload the file again. Pass `sock.updateMediaMessage`. */
    reuploadRequest: (msg: WAMessage) => Promise<WAMessage>;
    /** Gets a message when the file has to be uploaded again. */
    logger: ILogger;
};
/**
 * Downloads and decrypts the file of a message.
 *
 * @param message - the message
 * @param type - `'buffer'` for all of it at once, `'stream'` for large files
 * @param options - which part to download, and how
 * @param ctx - lets Baileys ask the phone for a file that is gone from the server
 * @returns the file
 * @throws `Boom` 400 if the message has no content, or 500 if its content has no file
 * @see https://baileys.wiki/messaging/media-messages
 */
export declare const downloadMediaMessage: <Type extends "buffer" | "stream">(message: WAMessage, type: Type, options: MediaDownloadOptions, ctx?: DownloadMediaMessageContext) => Promise<Type extends "buffer" ? Buffer<ArrayBufferLike> : Transform>;
/**
 * Finds the image, video, audio, sticker or file in a message.
 *
 * @param content - the content
 * @returns the media
 * @throws `Boom` 400 if there is none
 */
export declare const assertMediaContent: (content: proto.IMessage | null | undefined) => proto.Message.IVideoMessage | proto.Message.IImageMessage | proto.Message.IAudioMessage | proto.Message.IDocumentMessage | proto.Message.IStickerMessage;
export {};
