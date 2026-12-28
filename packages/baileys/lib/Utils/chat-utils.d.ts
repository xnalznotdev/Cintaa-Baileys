import { proto } from 'protococktail';
/**
 * Thrown when a patch's local and server LTHash MACs differ.
 *
 * `decodePatches` throws this error so the caller can recover by resyncing the
 * collection from a snapshot.
 */
export declare class LTHashMismatchError extends Error {
    /** The collection that differs. */
    readonly patchName: string;
    /** The version it was at. */
    readonly version: number;
    constructor(patchName: string, version: number);
}
import type { ChatModification, ChatMutation, Contact, CoreEventSink, InitialAppStateSyncOptions, LTHashState, WAPatchCreate, WAPatchName } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
type FetchAppStateSyncKey = (keyId: string) => Promise<proto.Message.IAppStateSyncKeyData | null | undefined>;
/** The changes in a collection, by the index of each one as JSON. */
export type ChatMutationMap = {
    [index: string]: ChatMutation;
};
type Mac = {
    indexMac: Uint8Array;
    valueMac: Uint8Array;
    operation: proto.SyncdMutation.SyncdOperation;
};
/**
 * Works out the new hash of a collection from the changes made to it.
 *
 * @param state - the collection's state before the changes
 * @returns `mix()` to add a change, and `finish()` to get the new hash and index
 */
export declare const makeLtHashGenerator: ({ indexValueMap, hash }: Pick<LTHashState, "hash" | "indexValueMap">) => {
    mix: ({ indexMac, valueMac, operation }: Mac) => void;
    finish: () => {
        hash: Buffer<ArrayBuffer>;
        indexValueMap: {
            [indexMacBase64: string]: {
                valueMac: Uint8Array | Buffer;
            };
        };
    };
};
/**
 * Makes the state of a collection that was never synced.
 *
 * @returns the state, at version 0
 */
export declare const newLTHashState: () => LTHashState;
/**
 * Sets the version of a stored state to 0 if it isn't a number. Changes the state itself.
 *
 * @param state - the state
 * @returns the same state
 */
export declare const ensureLTHashStateVersion: (state: LTHashState) => LTHashState;
/** How many times Baileys tries to sync a collection before it gives up. */
export declare const MAX_SYNC_ATTEMPTS = 2;
/**
 * Check if an error is a missing app state sync key.
 * WA Web treats these as "Blocked" (waits for key arrival), not fatal.
 * In Baileys we retry with a snapshot which may use a different key.
 *
 * @param error - the error
 * @returns whether a key is missing
 */
export declare const isMissingKeyError: (error: any) => boolean;
/**
 * Determines if an app state sync error is unrecoverable.
 * TypeError indicates a WASM crash; otherwise we give up after MAX_SYNC_ATTEMPTS.
 * Missing keys are NOT checked here — they are handled separately as "Blocked".
 *
 * @param error - the error
 * @param attempts - how many times it was tried
 * @returns whether to give up
 */
export declare const isAppStateSyncIrrecoverable: (error: any, attempts: number) => boolean;
/**
 * Encrypts one or more changes to a collection so they can be sent.
 *
 * @param patchCreate - the change, or several changes to the same collection that must apply together
 * @param myAppStateKeyId - the ID of the key to use, `myAppStateKeyId` of the credentials
 * @param state - the collection's state
 * @param getAppStateSyncKey - finds a key by its ID
 * @returns the encrypted patch, and the state after it
 * @throws `Boom` if the key is missing. See {@link isMissingKeyError}
 */
export declare const encodeSyncdPatch: (patchCreate: WAPatchCreate | WAPatchCreate[], myAppStateKeyId: string, state: LTHashState, getAppStateSyncKey: FetchAppStateSyncKey) => Promise<{
    patch: proto.ISyncdPatch;
    state: LTHashState;
}>;
/**
 * Decrypts a list of changes.
 *
 * @param msgMutations - the changes
 * @param initialState - the collection's state before them
 * @param getAppStateSyncKey - finds a key by its ID
 * @param onMutation - gets each decrypted change
 * @param validateMacs - check the signature of each change
 * @returns the new hash and index
 */
export declare const decodeSyncdMutations: (msgMutations: (proto.ISyncdMutation | proto.ISyncdRecord)[], initialState: LTHashState, getAppStateSyncKey: FetchAppStateSyncKey, onMutation: (mutation: ChatMutation) => void, validateMacs: boolean) => Promise<{
    hash: Buffer<ArrayBuffer>;
    indexValueMap: {
        [indexMacBase64: string]: {
            valueMac: Uint8Array | Buffer;
        };
    };
}>;
/**
 * Decrypts a patch, which is one version of a collection.
 *
 * @param msg - the patch
 * @param name - the collection
 * @param initialState - the collection's state before it
 * @param getAppStateSyncKey - finds a key by its ID
 * @param onMutation - gets each decrypted change
 * @param validateMacs - check the signatures
 * @returns the new hash and index
 * @throws `Boom` if a key is missing or the signature is wrong
 */
export declare const decodeSyncdPatch: (msg: proto.ISyncdPatch, name: WAPatchName, initialState: LTHashState, getAppStateSyncKey: FetchAppStateSyncKey, onMutation: (mutation: ChatMutation) => void, validateMacs: boolean) => Promise<{
    hash: Buffer<ArrayBuffer>;
    indexValueMap: {
        [indexMacBase64: string]: {
            valueMac: Uint8Array | Buffer;
        };
    };
}>;
/**
 * Reads WhatsApp's answer to a request to sync the app state, and downloads the snapshots in it.
 *
 * @param result - the answer
 * @param options - options for the downloads
 * @param host - the server to download from, `sock.getMediaHost()`. Without it, {@link DEF_MEDIA_HOST} is used,
 * which may not work in every region
 * @returns the patches of each collection, whether there are more, and the snapshot, if it has one
 */
export declare const extractSyncdPatches: (result: BinaryNode, options: RequestInit, host?: string) => Promise<{
    critical_unblock_low: {
        patches: proto.ISyncdPatch[];
        hasMorePatches: boolean;
        snapshot?: proto.ISyncdSnapshot;
    };
    regular_high: {
        patches: proto.ISyncdPatch[];
        hasMorePatches: boolean;
        snapshot?: proto.ISyncdSnapshot;
    };
    regular_low: {
        patches: proto.ISyncdPatch[];
        hasMorePatches: boolean;
        snapshot?: proto.ISyncdSnapshot;
    };
    critical_block: {
        patches: proto.ISyncdPatch[];
        hasMorePatches: boolean;
        snapshot?: proto.ISyncdSnapshot;
    };
    regular: {
        patches: proto.ISyncdPatch[];
        hasMorePatches: boolean;
        snapshot?: proto.ISyncdSnapshot;
    };
}>;
/**
 * Downloads and decrypts app state that is too large to be sent in a stanza.
 *
 * @param blob - where it is
 * @param options - options for the download
 * @param host - the server to download from
 * @returns the bytes
 */
export declare const downloadExternalBlob: (blob: proto.IExternalBlobReference, options: RequestInit, host?: string) => Promise<Buffer<ArrayBuffer>>;
/**
 * Downloads the changes of a patch that is too large to be sent in a stanza.
 *
 * @param blob - where it is
 * @param options - options for the download
 * @param host - the server to download from
 * @returns the changes, still encrypted
 */
export declare const downloadExternalPatch: (blob: proto.IExternalBlobReference, options: RequestInit, host?: string) => Promise<proto.SyncdMutations>;
/**
 * Decrypts a snapshot, which is a whole collection.
 *
 * @param name - the collection
 * @param snapshot - the snapshot
 * @param getAppStateSyncKey - finds a key by its ID
 * @param minimumVersionNumber - return the changes only if the snapshot is newer than this version
 * @param validateMacs - check the signatures
 * @param logger - gets a warning when the snapshot's hash is wrong
 * @returns the new state and the changes
 * @throws `Boom` if a key is missing
 */
export declare const decodeSyncdSnapshot: (name: WAPatchName, snapshot: proto.ISyncdSnapshot, getAppStateSyncKey: FetchAppStateSyncKey, minimumVersionNumber: number | undefined, validateMacs?: boolean, logger?: ILogger) => Promise<{
    state: LTHashState;
    mutationMap: ChatMutationMap;
}>;
/**
 * Decrypts the patches of a collection in order. A patch that can't be read is skipped.
 *
 * @param name - the collection
 * @param syncds - the patches
 * @param initial - the collection's state before them
 * @param getAppStateSyncKey - finds a key by its ID
 * @param options - options for the downloads
 * @param minimumVersionNumber - return only the changes newer than this version
 * @param logger - gets a warning for a patch that is skipped
 * @param validateMacs - check the signatures
 * @param host - the server to download from
 * @returns the new state and the changes
 * @throws {@link LTHashMismatchError} if the hash is wrong, or `Boom` if a key is missing
 */
export declare const decodePatches: (name: WAPatchName, syncds: proto.ISyncdPatch[], initial: LTHashState, getAppStateSyncKey: FetchAppStateSyncKey, options: RequestInit, minimumVersionNumber?: number, logger?: ILogger, validateMacs?: boolean, host?: string) => Promise<{
    state: LTHashState;
    mutationMap: ChatMutationMap;
}>;
/**
 * Turns what you pass to `chatModify()` into a change to the app state.
 *
 * @param mod - the change to the chat
 * @param jid - the chat
 * @returns the change, ready for {@link encodeSyncdPatch}
 * @throws `Boom` if the change isn't supported
 */
export declare const chatModificationToAppPatch: (mod: ChatModification, jid: string) => WAPatchCreate;
/**
 * Emits the events for a decrypted change, such as `chats.update` or `contacts.upsert`.
 *
 * @param syncAction - the change
 * @param ev - the event emitter
 * @param me - your own account
 * @param initialSyncOpts - set during the first sync
 * @param logger - gets each change
 * @param statusAliases - alternate identities known for status posters in this batch
 */
export declare const processSyncAction: (syncAction: ChatMutation, ev: CoreEventSink, me: Contact, initialSyncOpts?: InitialAppStateSyncOptions, logger?: ILogger, statusAliases?: ReadonlyMap<string, string>) => void;
export {};
