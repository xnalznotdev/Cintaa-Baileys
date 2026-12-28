import type Long from 'long';
import { proto } from 'protococktail';
import type { LIDMappingStore } from '../Signal/lid-mapping.js';
import type { WAMessageKey } from '../Types/index.js';
import type { ILogger } from './logger.js';
import { type AddonJidPair } from './message-secret-crypto.js';
/**
 * One decryption core for every message that piggybacks on a parent's
 * `messageContextInfo.messageSecret` (WA Web `WAWebAddonEncryption`,
 * `WAWebBotMessageSecret`).
 */
export type MessageAddonKind = 'pollVote' | 'encReaction' | 'encComment' | 'eventResponse' | 'eventEdit' | 'messageEdit' | 'pollEdit' | 'pollAddOption' | 'botMessage';
/** Why {@link decryptMessageAddon} failed. */
export type MessageAddonFailureReason = 
/** the message carries no addon this module understands */
'not-addon'
/** missing target key, IV not 12 bytes, payload shorter than the GCM tag, or a bad msmsg envelope */
 | 'invalid-envelope'
/** `getParent` did not find the parent under its key or its LID/PN alternate */
 | 'parent-missing' | 'secret-missing' | 'secret-bad-length'
/** no JID candidate pair authenticated */
 | 'decrypt-failed'
/** decrypted, but the plaintext is not the expected protobuf */
 | 'decode-failed'
/** decoded, but the payload breaks a WA rule (missing reaction timestamp, bad option hash, edit key mismatch) */
 | 'invalid-payload'
/** an edit whose author is not the parent's author */
 | 'sender-mismatch'
/** a message edit authored more than 20 minutes after its parent */
 | 'outside-edit-window';
/** `SecretEncryptedMessage.SecretEncType` (WAWebProtobufsE2E); 4 and 5 are newer than the bundled proto */
export declare const SECRET_ENC_TYPE: {
    readonly EVENT_EDIT: 1;
    readonly MESSAGE_EDIT: 2;
    readonly MESSAGE_SCHEDULE: 3;
    readonly POLL_EDIT: 4;
    readonly POLL_ADD_OPTION: 5;
};
/** Default `message_edit_window_duration_seconds` WA AB prop */
export declare const MESSAGE_EDIT_WINDOW_SECONDS: number;
/** The encrypted part of an addon. */
export type MessageAddonEnvelope = {
    /** What kind of addon it is. */
    kind: Exclude<MessageAddonKind, 'botMessage'>;
    /** The message it belongs to. */
    targetKey?: proto.IMessageKey | null;
    /** The encrypted data. */
    encPayload?: Uint8Array | null;
    /** The initialization vector. */
    encIv?: Uint8Array | null;
};
/**
 * Finds the addon in a message.
 *
 * @param message - the content
 * @returns the encrypted part, or `undefined` if there is no addon or its type is unknown
 */
export declare const getMessageAddonEnvelope: (message: proto.IMessage | null | undefined) => MessageAddonEnvelope | undefined;
/**
 * Tells what kind of addon a message is.
 *
 * @param message - the content
 * @returns the kind, or `undefined` if it isn't one
 */
export declare const getMessageAddonKind: (message: proto.IMessage | null | undefined) => "pollAddOption" | "pollVote" | "eventResponse" | "eventEdit" | "encReaction" | "encComment" | "messageEdit" | "pollEdit" | undefined;
/** A messageSecret as stores hand it back: bytes, base64 text, or a JSON-serialised Buffer. */
export type StoredMessageSecret = Uint8Array | string | {
    type: 'Buffer';
    /** The bytes. */
    data: number[];
} | null | undefined;
/**
 * Turns a stored message secret back into bytes.
 *
 * @param secret - the secret, in any form a store returns
 * @returns the bytes, or `undefined` if there are none
 */
export declare const toMessageSecretBytes: (secret: StoredMessageSecret) => Uint8Array | undefined;
/**
 * Reads the message secret of a stored message.
 *
 * @param message - the content
 * @returns the secret, or `undefined` if it has none
 */
export declare const getMessageSecret: (message: proto.IMessage | null | undefined) => Uint8Array | undefined;
/** What is needed from the message an addon belongs to. */
export interface MessageAddonParent {
    /** Its secret. */
    messageSecret?: StoredMessageSecret;
    /** The parent's send time in seconds; enables the message-edit window check. */
    timestampS?: number;
}
/** What {@link decryptMessageAddon} needs from you. */
export interface MessageAddonDeps {
    /** Our account, as in `creds.me`. */
    me: {
        /** Our phone number JID. */
        id: string;
        /** Our LID. */
        lid?: string | null;
    };
    /** Called with the parent key as received and, on a miss, with its LID/PN alternate. */
    getParent: (key: WAMessageKey) => Promise<MessageAddonParent | undefined>;
    /**
     * Parents Baileys stored itself (see `MessageSecretStore`). Tried with the key and
     * its LID/PN alternate before `getParent`, which stays the fallback.
     */
    getStoredParent?: (key: WAMessageKey) => Promise<MessageAddonParent | undefined>;
    /** Finds the LID of a phone number and back. Pass `sock.signalRepository.lidMapping`. */
    lidMapping?: Pick<LIDMappingStore, 'getLIDForPN' | 'getPNForLID'>;
    /** Gets debug messages. */
    logger?: ILogger;
}
/**
 * Makes `getParent` of {@link MessageAddonDeps} from the `getMessage` of your config.
 *
 * @param getMessage - finds a stored message by its key
 * @returns the function
 */
export declare const makeAddonParentLookup: (getMessage: (key: WAMessageKey) => Promise<proto.IMessage | undefined>) => (key: WAMessageKey) => Promise<MessageAddonParent | undefined>;
/** Parsed `<message>` children for a `<enc type="msmsg">` bot reply. */
export interface BotMessageInput {
    /** Content of `<enc type="msmsg">`: a `MessageSecretMessage` protobuf. */
    ciphertext: Uint8Array;
    /** The bot that wrote the reply (stanza `participant` or `from`). */
    author: string;
    /** `<meta target_id>`: our message the bot is answering. */
    targetId: string;
    /** `<meta target_sender_jid>`. */
    targetSenderJid?: string;
    /** `<meta target_chat_jid>`. */
    targetChatJid?: string;
    /** `<meta target_chat_jid_lid>`: the same chat by LID. */
    targetChatLid?: string;
    /** `<bot edit_target_id>`. */
    editTargetId?: string;
    /** `<bot edit>`: first, full, inner or last. */
    editType?: string;
}
/** An addon to decrypt. */
export interface DecryptMessageAddonInput {
    /** The addon's own key, from our perspective (as Baileys emits it after `cleanMessage`). */
    key: WAMessageKey;
    /** The addon content: pollUpdateMessage, encReactionMessage, secretEncryptedMessage, ... */
    message?: proto.IMessage | null;
    /** The addon's timestamp in seconds, for the message-edit window. */
    messageTimestamp?: number | Long | null;
    /** Set instead of `message` for a Meta AI `<enc type="msmsg">` reply. */
    bot?: BotMessageInput;
}
/** A decrypted addon. `kind` tells what `message` holds. */
export type DecryptedMessageAddon = {
    kind: 'pollVote';
    /** The options that were voted for, as hashes. */
    message: proto.Message.IPollVoteMessage;
} | {
    kind: 'encReaction';
    /** The reaction. */
    message: proto.Message.IReactionMessage;
} | {
    kind: 'eventResponse';
    /** The answer to the event. */
    message: proto.Message.IEventResponseMessage;
} | {
    /** What kind of addon it was. */
    kind: 'encComment' | 'eventEdit' | 'messageEdit' | 'pollEdit' | 'pollAddOption' | 'botMessage';
    /** The new content. */
    message: proto.IMessage;
};
/** What {@link decryptMessageAddon} returns. Check `ok` first. */
export type MessageAddonResult = (DecryptedMessageAddon & {
    ok: true;
    /** The parent's key, from our perspective. */
    targetKey: WAMessageKey;
    /** The JIDs that authenticated: parent author / addon author (bot: target sender / bot). */
    usedJids: {
        /** The author of the message the addon belongs to. For a bot message, who it was for. */
        original: string;
        /** The author of the addon. For a bot message, the bot. */
        addon: string;
    };
    /** The decrypted bytes, before they were decoded. */
    plaintext: Uint8Array;
}) | {
    ok: false;
    /** What kind of addon it is, if that is known. */
    kind?: MessageAddonKind;
    /** The message it belongs to, if that is known. */
    targetKey?: WAMessageKey;
    /** Why it failed. */
    reason: MessageAddonFailureReason;
    /** The error behind it, if there was one. */
    error?: unknown;
};
/** One user in every form we know: LID, PN and the form it was given in. All without device. */
export type AddonJidForms = {
    /** The form it was given in. */
    stored: string;
    /** The LID. */
    lid?: string;
    /** The phone number JID. */
    pn?: string;
};
/**
 * JID pairs to try, in WA Web's order (`WAWebAddonEncryption.decryptAddOn`):
 * LID/LID, PN/PN, the forms as stored, then the mixed pairs WA logs as
 * `addon-asymmetric-decryption-*`. Remaining combinations follow so bot and
 * hosted JIDs still get a chance.
 *
 * @param original - who wrote the message the addon belongs to
 * @param addon - who wrote the addon
 * @returns the pairs, without duplicates
 */
export declare const buildAddonJidCandidates: (original: AddonJidForms, addon: AddonJidForms) => AddonJidPair[];
/**
 * Decrypt an addon that uses a message secret.
 *
 * Supports poll votes, encrypted reactions and comments, event responses,
 * secret-encrypted event, message and poll edits, poll option additions,
 * and Meta AI `msmsg` replies. Returned failures include a reason.
 *
 * @param input - the addon
 * @param deps - your account, and how to find the message it belongs to
 * @returns the decrypted addon, or the reason it failed
 */
export declare function decryptMessageAddon(input: DecryptMessageAddonInput, deps: MessageAddonDeps): Promise<MessageAddonResult>;
