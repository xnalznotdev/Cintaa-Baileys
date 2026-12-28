import { proto } from 'protococktail';
import type { WAMessage, WAMessageContent, WAMessageKey } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
/**
 * Most targets WA accepts in one status `<mentioned_users>` list
 * (WASmaxStatusPublishPostBroadcastStatusRPC, `REPEATED_CHILD(..., 1, 5)`)
 */
export declare const MAX_STATUS_MENTIONS = 5;
/**
 * True when the message is an addon or protocol message that must not be wrapped as a group status
 * post. Looks inside future-proof wrappers, so `ephemeralMessage { protocolMessage }` counts as an addon.
 *
 * @param message - the content
 * @returns whether it must not be wrapped
 */
export declare const isGroupStatusAddon: (message: WAMessageContent) => boolean;
/**
 * Wrap content as a group status post: `Message.groupStatusMessageV2 { message }`
 * (WAE2E field 103, unwrapped by WAWebE2EProtoParser). `messageContextInfo` stays on the outer
 * message, as WA Web does for `deviceSentMessage`. The inner content's `contextInfo.isGroupStatus`
 * (ContextInfo field 66) is set when the content carries a context info.
 *
 * Addons and protocol messages are returned unchanged.
 *
 * @param message - the content
 * @returns the wrapped content
 */
export declare const wrapGroupStatusMessage: (message: WAMessageContent) => WAMessageContent;
/**
 * Tells whether a message is wrapped as a group status.
 *
 * @param message - the content
 * @returns whether it is
 */
export declare const hasGroupStatusWrapper: (message: WAMessageContent | null | undefined) => boolean;
/**
 * True when the stanza itself marks a group status: a `<status>` stanza from a group
 * (WAWebCommsHandleMessagingStanza) or `<meta is_group_status="true">` (WAWebHandleMsgParser).
 * WA Web uses this stanza-level flag to pick the `status` delivery receipt class.
 *
 * @param node - the stanza
 * @returns whether it is a group status
 */
export declare const isGroupStatusStanza: (node: BinaryNode) => boolean;
/**
 * Tells whether a message is a group status. A reaction or reply to one counts only if WhatsApp marked it as a group
 * status when it arrived.
 *
 * @param msg - the message
 * @returns whether it is
 */
export declare const isGroupStatusMessage: (msg: Pick<WAMessage, "isGroupStatus" | "message">) => boolean;
/**
 * Build the notice sent to a target mentioned in a personal status. Groups get
 * `groupStatusMentionMessage` (WAE2E field 92), users `statusMentionMessage` (field 87), both
 * wrapping `protocolMessage { key, type: STATUS_MENTION_MESSAGE }`.
 *
 * @param statusKey - the status
 * @param target - who is mentioned
 * @returns the message content
 * @throws `Boom` 400 if the status has no ID
 */
export declare const generateStatusMentionMessage: (statusKey: WAMessageKey, target: string) => WAMessageContent;
/**
 * Gives the `<meta>` attributes to send with a status mention.
 *
 * @param target - who is mentioned
 * @returns the attributes
 */
export declare const getStatusMentionMetaAttrs: (target: string) => Record<string, string>;
/**
 * Reads the notice that someone mentioned you or a group in their status.
 *
 * @param message - the content
 * @returns the status, and whether a group was mentioned, or `undefined` if it isn't such a notice
 */
export declare const getStatusMention: (message: WAMessageContent | null | undefined) => {
    statusId: string | undefined;
    statusKey: proto.IMessageKey | undefined;
    isGroupMention: boolean;
} | undefined;
