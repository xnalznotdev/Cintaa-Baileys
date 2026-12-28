import { proto } from 'protococktail';
import type { CommentOptions, EventEditOptions, EventResponseOptions, PollVoteOptions } from '../Types/index.js';
import { type BinaryNodeAttributes } from '../WABinary/index.js';
import { type AddonJidPair } from './message-secret-crypto.js';
/**
 * Builds an encrypted poll vote. `sendMessage()` with `pollVote` does this for you, and finds the secret and the
 * JIDs.
 *
 * @param vote - the poll and the chosen options. No options removes your vote
 * @param messageSecret - the poll's `messageContextInfo.messageSecret`
 * @param jids - who made the poll, and who votes
 * @returns the message content
 * @throws `Boom` 400 if an option is invalid
 */
export declare const buildPollVoteMessage: ({ key, selectedOptions }: Pick<PollVoteOptions, "key" | "selectedOptions">, messageSecret: Uint8Array, jids: AddonJidPair) => proto.IMessage;
/**
 * Builds an encrypted answer to an event. `sendMessage()` with `eventResponse` does this for you, and finds the
 * secret and the JIDs.
 *
 * @param answer - the event and your answer
 * @param messageSecret - the event's `messageContextInfo.messageSecret`
 * @param jids - who made the event, and who answers
 * @returns the message content
 * @throws `Boom` 400 if the answer is invalid
 */
export declare const buildEventResponseMessage: ({ key, response, extraGuestCount }: Pick<EventResponseOptions, "key" | "response" | "extraGuestCount">, messageSecret: Uint8Array, jids: AddonJidPair) => proto.IMessage;
/**
 * Builds an encrypted change to an event, or cancels it. `sendMessage()` with `eventEdit` does this for you, and
 * finds the secret and the JIDs.
 *
 * @param options - the event and what to change
 * @param messageSecret - the event's `messageContextInfo.messageSecret`
 * @param jids - who made the event, and who changes it
 * @returns the message content
 * @throws `Boom` 400 if a value is invalid
 */
export declare const buildEventEditMessage: (options: Pick<EventEditOptions, "key" | "name" | "description" | "startDate" | "endDate" | "location" | "joinLink" | "isCancelled" | "isScheduleCall" | "extraGuestsAllowed" | "reminderOffsetSec">, messageSecret: Uint8Array, jids: AddonJidPair) => proto.IMessage;
/**
 * Builds an encrypted comment on a post of an announcement group. `sendMessage()` with `comment` does this for you,
 * and finds the secret and the JIDs.
 *
 * @param comment - the post and the text of the comment
 * @param messageSecret - the post's `messageContextInfo.messageSecret`
 * @param jids - the LIDs of who wrote the post, and of who comments
 * @param content - what gets encrypted. By default the text, with a new secret for reactions to the comment
 * @returns the message content
 * @throws `Boom` 400 if the comment has no text, or the author of the post has no LID
 */
export declare const buildCommentMessage: ({ key, text }: CommentOptions, messageSecret: Uint8Array, jids: AddonJidPair, content?: proto.IMessage) => proto.IMessage;
/**
 * The `<meta>` attributes of a vote, comment, event, event answer, event edit, poll edit or event invite. Read from the message
 * itself, so a retry that resends the stored message is marked like the first send.
 *
 * @param message - the message
 * @returns the attributes, or `undefined` if the message needs none
 */
export declare const getAddonMetaAttrs: (message: proto.IMessage | null | undefined) => BinaryNodeAttributes | undefined;
