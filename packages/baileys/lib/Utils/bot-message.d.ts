import { proto } from 'protococktail';
import { type BinaryNode, META_AI_BOT_JID } from '../WABinary/index.js';
export { META_AI_BOT_JID };
export declare const META_AI_PERSONA_ID = "867051314767696$760019659443059";
/**
 * Whether a JID belongs to a native `@bot` or legacy phone-number bot
 * (`WAWebBotUtils` / `Wid.isBot`). Matches `@bot`, `@c.us` and `@s.whatsapp.net`.
 */
export declare const isBotJid: (jid: string | undefined) => boolean;
/**
 * Derives `botMessageSecret` from a 32-byte `messageSecret` using HKDF-SHA256
 * with info `"Bot Message"` (`WAWebBotMessageSecret.genBotMsgSecretFromMsgSecret`).
 */
export declare const deriveBotMessageSecret: (messageSecret: Uint8Array) => Uint8Array;
/**
 * Give a message for a native bot what the bot's reply depends on: a 32-byte
 * messageSecret, which the reply is encrypted with, and the bot's default persona
 * when none is set. Mutates the message, so the copy the app stores (and later
 * returns from getMessage) keeps the secret.
 */
export declare const prepareMessageForBot: (message: proto.IMessage, botJid: string) => void;
/**
 * Finds the first `@bot` JID mentioned in a message's `contextInfo.mentionedJid`
 * (`WAWebSendTextMsgChatAction.getInvokedBotWid`). Works through futureproof
 * wrappers including `botInvokeMessage`, `ephemeralMessage`, and `documentWithCaptionMessage`.
 */
export declare const getInvokedBotJid: (message: proto.IMessage | null | undefined) => string | undefined;
/**
 * Builds the sanitized protobuf copy sent to an invoked `@bot` inside `<bot><to>`
 * (`WAWebE2EProtoGenerator.updateBotInvokeMsgProtoCopyForCapi` and `updateBotProtobuf`,
 * `WAWebBotReplaceMentionWidsWithPushnames`):
 * - clones without mutating the chat's message
 * - strips raw `messageSecret` and attaches derived `botMessageSecret`
 * - removes quoted context from non-bot messages so private chat messages are not leaked
 * - replaces `@<metaAiFbid>` with `@Meta AI` in text/caption
 * - strips `protocolMessage.key.remoteJid` / `participant` if present
 */
export declare const buildBotInvokeCopy: (message: proto.IMessage, botJid: string) => proto.IMessage;
/**
 * `persona_type` attribute for direct `@bot` sends (WAWebSimpleSignalPNToFBIDMigration.getFbidBotPersonaType).
 * Hatch/Muse and sidechat bots omit `persona_type`.
 */
export declare const getBotPersonaType: (botJid: string) => "default" | "1p" | "ugc" | undefined;
/**
 * `<bot>` stanza child for a direct 1:1 message to a `@bot`
 * (WAWebSendMsgCreateFanoutStanza + WAWebSendMsgBotStanza.genBotStanzaNode).
 */
export declare const buildDirectBotNode: (botJid: string) => BinaryNode;
/**
 * `<bot>` stanza child carrying the encrypted payload for an inline `@bot` invocation
 * in a 1:1 chat or group (`WAWebSendMsgBotStanza.genBotFanoutNode`, `WAWebSendGroupSkmsgJob.createBotFanoutNode`).
 */
export declare const buildInlineBotNode: (botJid: string, encNode: BinaryNode) => BinaryNode;
