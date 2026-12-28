import { proto } from 'protococktail';
import type { WAMessage } from '../Types/index.js';
import type { SignalRepositoryWithLIDStore } from '../Types/Signal.js';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
import { RetryReason } from './message-retry-manager.js';
/**
 * Finds the JID that a sender's session is stored under: the LID, if it is known.
 *
 * @param sender - the sender's JID
 * @param repository - the Signal repository, `sock.signalRepository`
 * @returns the LID, or the JID you passed
 */
export declare const getDecryptionJid: (sender: string, repository: SignalRepositoryWithLIDStore) => Promise<string>;
/** Why a message has no content: the stanza had none. */
export declare const NO_MESSAGE_FOUND_ERROR_TEXT = "Message absent from node";
/** Why a message has no content: its key was used already or never arrived. */
export declare const MISSING_KEYS_ERROR_TEXT = "Key used already or never filled";
/** Why a message failed: WhatsApp restricted your account. */
export declare const ACCOUNT_RESTRICTED_TEXT = "Your account has been restricted";
/** How often a failed decryption is tried again, and which errors mean there is no session. */
export declare const DECRYPTION_RETRY_CONFIG: {
    maxRetries: number;
    baseDelayMs: number;
    sessionRecordErrors: string[];
};
/** NACK reason codes we send to the server (client → server) */
export declare const NACK_REASONS: {
    SenderReachoutTimelocked: number;
    ParsingError: number;
    UnrecognizedStanza: number;
    UnrecognizedStanzaClass: number;
    UnrecognizedStanzaType: number;
    InvalidProtobuf: number;
    InvalidHostedCompanionStanza: number;
    MissingMessageSecret: number;
    SignalErrorOldCounter: number;
    MessageDeletedOnPeer: number;
    UnhandledError: number;
    UnsupportedAdminRevoke: number;
    UnsupportedLIDGroup: number;
    DBOperationFailed: number;
};
/**
 * Server-side error codes returned in ack stanzas (server → client) that we
 * currently have dedicated handlers for. Extend as more handlers are added.
 * Distinct from the client-side NackReason enum (WAWebCreateNackFromStanza).
 */
export declare const SERVER_ERROR_CODES: {
    /**
     * 1:1 message missing privacy token (tctoken). Usually means the account is
     * restricted: WhatsApp blocks starting new chats but preserves existing ones,
     * since established chats already carry a tctoken.
     */
    readonly MessageAccountRestriction: "463";
    /** Stanza validation failure (SMAX_INVALID) — likely stale device session */
    readonly SmaxInvalid: "479";
};
type MessageType = 'chat' | 'peer_broadcast' | 'other_broadcast' | 'group' | 'direct_peer_status' | 'other_status' | 'newsletter';
/**
 * Reads from a stanza whether it uses LIDs or phone numbers, and the other JID of the sender and recipient.
 *
 * @param stanza - the stanza
 * @returns `addressingMode`, and the other JIDs if the stanza has them
 */
export declare const extractAddressingContext: (stanza: BinaryNode) => {
    addressingMode: string;
    senderAlt: string | undefined;
    recipientAlt: string | undefined;
};
/**
 * Takes a message out of the wrapper that your other devices put around what they send. Keeps the context of the
 * wrapper, which has the message's secret.
 *
 * @param msg - the content
 * @returns the message inside, or the same content if it has no wrapper
 */
export declare const unwrapDeviceSentMessage: (msg: proto.IMessage) => proto.IMessage;
/**
 * Reads who sent a message, where, and when. Doesn't decrypt it.
 *
 * @param stanza - the message stanza
 * @param meId - your own JID
 * @param meLid - your own LID
 * @returns the message without content, its author, its sender and its type
 * @throws `Boom` if the stanza isn't a valid message
 */
export declare function decodeMessageNode(stanza: BinaryNode, meId: string, meLid: string): {
    fullMessage: WAMessage;
    author: string;
    sender: string;
    msgType: MessageType;
};
/** The error when your Signal repository can't keep separate sessions for statuses. */
export declare const UNSUPPORTED_STATUS_SESSION_ERROR_TEXT = "Signal repository does not support status sessions";
/**
 * Reads a message stanza and prepares to decrypt it.
 *
 * @param stanza - the message stanza
 * @param meId - your own JID
 * @param meLid - your own LID
 * @param repository - the Signal repository, `sock.signalRepository`
 * @param logger - gets errors
 * @param statusSessionMode - the `statusSessionMode` of the config
 * @returns the message, and `decrypt()`, which fills in its content. If that fails, the message gets the stub type
 * `CIPHERTEXT` instead
 */
export declare const decryptMessageNode: (stanza: BinaryNode, meId: string, meLid: string, repository: SignalRepositoryWithLIDStore, logger: ILogger, statusSessionMode?: 0 | 1 | 2 | 3) => {
    fullMessage: WAMessage;
    category: string | undefined;
    author: string;
    /** After `decrypt()`: the reason to put in a retry receipt, when it failed with one WA Web reports. */
    getRetryReason: () => RetryReason | undefined;
    decrypt(): Promise<void>;
};
/**
 * Tells whether a stanza uses the separate sessions for statuses. A group status does only if the stanza says so.
 *
 * @param stanza - the stanza
 * @param mode - the `statusSessionMode` of the config
 * @returns `'status'` if it does, otherwise `undefined`
 */
export declare function getStatusSessionScope(stanza: BinaryNode, mode?: 0 | 1 | 2 | 3): 'status' | undefined;
export {};
