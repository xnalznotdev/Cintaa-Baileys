import type { LIDMappingStore } from '../Signal/lid-mapping.js';
import type { SignalDataTypeMap, SignalKeyStoreWithRecordTransaction, SignalKeyStoreWithTransaction } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
/**
 * Mirrors WA Web's `Wid.isRegularUser()` (user ∧ ¬PSA ∧ ¬Bot ∧ ¬AiHub).
 * Works for both pre- and post-normalized JIDs (`@c.us` vs `@s.whatsapp.net`).
 */
export declare function isRegularUser(jid: string | undefined): boolean;
/** Sentinel key under `tctoken` store holding a JSON array of tracked storage JIDs for cross-session pruning. */
export declare const TC_TOKEN_INDEX_KEY = "__index";
/** Read the persisted tctoken JID index and return its entries (never contains the sentinel key itself). */
export declare function readTcTokenIndex(keys: SignalKeyStoreWithTransaction): Promise<string[]>;
/** Build a SignalDataSet fragment that writes the merged index (persisted ∪ added) under the sentinel key.
 *
 * @deprecated Prefer {@link commitTcTokenWithIndex}, which performs the read
 * → merge → write atomically under a `transactWith` lock on the index
 * record. This helper still works but the caller must arrange its own
 * locking to avoid two concurrent invocations each reading the same
 * pre-merge state and clobbering each other's additions on commit.
 */
export declare function buildMergedTcTokenIndexWrite(keys: SignalKeyStoreWithTransaction, addedJids: Iterable<string>): Promise<{
    [TC_TOKEN_INDEX_KEY]: {
        token: Buffer;
    };
}>;
/**
 * Atomically commit a tctoken index update (and any accompanying per-jid
 * token writes) under a `transactWith` lock on the index record.
 *
 * Two concurrent callers using {@link buildMergedTcTokenIndexWrite} + a manual
 * `keys.set` would each read the same pre-merge state and then commit
 * their own merge, losing the other's additions. Wrapping the read +
 * write in one transactWith on `{ type: 'tctoken', id: '__index' }`
 * serializes them through the LockManager. Per-jid token writes can
 * piggyback on the same transactWith by passing them in `extraWrites`
 * — they're committed in the same atomic `state.set` as the index
 * update, so a partial-commit window cannot exist.
 *
 * Records held: the index sentinel + every per-jid key in `extraWrites`.
 * Concurrent callers touching disjoint jids and not the index proceed
 * in parallel.
 */
export declare function commitTcTokenWithIndex(keys: SignalKeyStoreWithRecordTransaction, addedJids: Iterable<string>, extraWrites?: {
    [jid: string]: SignalDataTypeMap['tctoken'] | null;
}): Promise<void>;
export declare function isTcTokenExpired(timestamp: number | string | null | undefined): boolean;
export declare function shouldSendNewTcToken(senderTimestamp: number | undefined): boolean;
/** Resolve JID to LID for tctoken storage (WA Web stores under LID) */
export declare function resolveTcTokenJid(jid: string, getLIDForPN: (pn: string) => Promise<string | null>): Promise<string>;
/** Resolve target JID for issuing privacy token based on AB prop 14303 */
export declare function resolveIssuanceJid(jid: string, issueToLid: boolean, getLIDForPN: (pn: string) => Promise<string | null>, getPNForLID?: (lid: string) => Promise<string | null>): Promise<string>;
type TcTokenParams = {
    jid: string;
    baseContent?: BinaryNode[];
    authState: {
        keys: SignalKeyStoreWithTransaction;
    };
    getLIDForPN: (pn: string) => Promise<string | null>;
};
export declare function buildTcTokenFromJid({ authState, jid, baseContent, getLIDForPN }: TcTokenParams): Promise<BinaryNode[] | undefined>;
type StoreTcTokensParams = {
    result: BinaryNode;
    fallbackJid: string;
    keys: SignalKeyStoreWithTransaction;
    getLIDForPN: (pn: string) => Promise<string | null>;
    onNewJidStored?: (jid: string) => void;
};
export declare function storeTcTokensFromIqResult({ result, fallbackJid, keys, getLIDForPN, onNewJidStored }: StoreTcTokensParams): Promise<void>;
type TcTokenSocket = {
    authState: {
        keys: SignalKeyStoreWithTransaction;
    };
    signalRepository: {
        lidMapping: Pick<LIDMappingStore, 'getLIDForPN' | 'getPNForLID'>;
    };
};
type TcTokenIssuanceSocket = TcTokenSocket & {
    authState: {
        keys: SignalKeyStoreWithRecordTransaction;
    };
    serverProps: {
        lidTrustedTokenIssueToLid: boolean;
    };
    issuePrivacyTokens(jids: string[], timestamp?: number): Promise<BinaryNode>;
};
/**
 * Reads the token that shows a contact you have talked before. WhatsApp wants it for some messages and calls.
 *
 * @param sock - the socket
 * @param jid - the contact
 * @param logger - gets errors
 * @param options - `useUSync: false` to use only LIDs already known, instead of asking WhatsApp
 * @returns the token, or `undefined` if there is none or it expired
 */
export declare function readTcToken(sock: TcTokenSocket, jid: string, logger?: ILogger, 
/** `useUSync: false` only uses the LIDs already known, instead of asking WhatsApp for a missing one */
options?: {
    useUSync?: boolean;
}): Promise<Uint8Array | undefined>;
/**
 * Gives a contact a token that shows you have talked before, unless they got one a short while ago.
 *
 * @param sock - the socket
 * @param jid - the contact
 * @param logger - gets errors
 */
export declare function issueTcTokenIfNeeded(sock: TcTokenIssuanceSocket, jid: string, logger?: ILogger): Promise<void>;
export {};
