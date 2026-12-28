import type { proto } from 'protococktail';
/** The context info of content without wrappers */
export declare const getContextInfo: (content: proto.IMessage | undefined) => proto.IContextInfo | null | undefined;
/**
 * Puts content in the wrappers WhatsApp Web sends it in (WAWebE2EProtoGenerator): documents with a caption, and voice
 * notes that play once. Runs right before a message is encoded, so callers, events and `patchMessageBeforeSending`
 * keep seeing the plain form. Content that already has its wrapper stays as it is.
 *
 * @param message - the content. It is not changed
 * @param wrapDocument - whether a document at this level still needs its wrapper
 * @param depth - how many levels were opened so far
 * @returns the content to encode, or `message` itself if it needs no wrapper
 */
export declare const toWireContent: (message: proto.IMessage, wrapDocument?: boolean, depth?: number) => proto.IMessage;
