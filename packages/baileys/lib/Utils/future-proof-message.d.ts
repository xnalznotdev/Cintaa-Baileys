import type { proto } from 'protococktail';
/** The wrapper around the real content of a message, such as `ephemeralMessage`, if it has one (WAWebFutureproofProtoUtils) */
export declare const getFutureProofMessage: (message: proto.IMessage | null | undefined) => proto.Message.IFutureProofMessage | null | undefined;
/** Whether the message is view once media, inside any of the wrappers `normalizeMessageContent` removes */
export declare const isViewOnceContent: (message: proto.IMessage | null | undefined) => boolean;
/** Puts content in a wrapper. The context info and the group key stay outside, where WhatsApp reads them */
export declare const wrapContent: (wrapper: "documentWithCaptionMessage" | "groupMentionedMessage", { messageContextInfo, senderKeyDistributionMessage, ...content }: proto.IMessage) => proto.IMessage;
