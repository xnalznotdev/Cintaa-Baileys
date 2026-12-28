import { proto } from 'protococktail';
import type { ChatThemeChange, ChatThemeOptions, MessageContentGenerationOptions, WAMessage } from '../Types/index.js';
/**
 * Builds the message that sets or removes the theme everyone in a chat sees. The rules come from WhatsApp for
 * Android: WhatsApp Web can neither send nor show these.
 */
export declare const prepareChatThemeMessage: (theme: ChatThemeOptions | false, options: MessageContentGenerationOptions) => Promise<proto.Message.IProtocolMessage>;
/**
 * Reads the theme change in a message, with the checks Android makes before it applies one. Whether the author may
 * change the group's info is not checked, as that needs the group's metadata.
 *
 * @param message - the message
 * @param meId - your JID, the author of messages you sent
 * @returns the change, or `undefined` if the message has none that phones would apply
 */
export declare const getChatThemeChange: ({ key, message }: Pick<WAMessage, "key" | "message">, meId?: string) => ChatThemeChange | undefined;
