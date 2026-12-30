import type { SignalRepositoryWithLIDStore } from '../Types/index.js';
import type { AuthenticationCreds, AuthenticationState, KeyPair, SignalIdentity, SignalKeyStore, SignedKeyPair } from '../Types/Auth.js';
import { type BinaryNode, type FullJid } from '../WABinary/index.js';
import type { USyncQueryResultList } from '../WAUSync/index.js';
/**
 * Builds the identity of an account's phone.
 *
 * @param wid - the account's JID
 * @param accountSignatureKey - the account's public key
 * @returns the identity
 */
export declare const createSignalIdentity: (wid: string, accountSignatureKey: Uint8Array) => SignalIdentity;
/**
 * Reads a range of pre-keys.
 *
 * @param store - the key store
 * @param min - the first ID
 * @param limit - the ID to stop before
 * @returns the keys by ID
 */
export declare const getPreKeys: ({ get }: SignalKeyStore, min: number, limit: number) => Promise<{
    [id: string]: KeyPair;
}>;
/**
 * Works out which pre-keys to upload and makes the missing ones. Doesn't save them.
 *
 * @param creds - your credentials
 * @param range - how many keys you need
 * @returns the new keys, the last ID, and the first ID and number of keys to upload
 */
export declare const generateOrGetPreKeys: (creds: AuthenticationCreds, range: number) => {
    newPreKeys: {
        [id: number]: KeyPair;
    };
    lastPreKeyId: number;
    preKeysRange: readonly [number, number];
};
/**
 * Builds the node of a signed pre-key.
 *
 * @param key - the key
 * @returns the node
 */
export declare const xmppSignedPreKey: (key: SignedKeyPair) => BinaryNode;
/**
 * Builds the node of a pre-key.
 *
 * @param pair - the key
 * @param id - its ID
 * @returns the node
 */
export declare const xmppPreKey: (pair: KeyPair, id: number) => BinaryNode;
/**
 * Reads the keys that a device puts in a retry receipt, to start a new session with it.
 *
 * @param receipt - the receipt
 * @returns the keys, or `null` if there are none or they are invalid
 */
export declare const extractE2ESessionFromRetryReceipt: (receipt: BinaryNode) => {
    registrationId: number;
    identityKey: Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike>;
    signedPreKey: {
        keyId: number;
        publicKey: Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike>;
        signature: Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike>;
    };
    preKey: {
        keyId: number;
        publicKey: Uint8Array;
    } | undefined;
} | null;
/**
 * Reads the keys WhatsApp sent for some devices, and starts a session with each.
 *
 * @param node - WhatsApp's answer
 * @param repository - the Signal repository, `sock.signalRepository`
 * @param onlyIfMissing - keeps a working session with the same identity key that was set up since the keys were asked for
 * @param withoutKeys - only for internal use. Devices to look out for: those that got usable keys are removed, and all
 * of them when a session can't be saved, as asking for the keys again wouldn't help
 * @throws the first error of a device, after the other devices are done. If a session can't be saved, the rest is
 * skipped and the error of the store is thrown
 */
export declare const parseAndInjectE2ESessions: (node: BinaryNode, repository: SignalRepositoryWithLIDStore, onlyIfMissing?: boolean, withoutKeys?: Set<string>) => Promise<void>;
/**
 * Lists the devices in the result of a device query, except your own.
 *
 * @param result - the users in the result
 * @param myJid - your own JID, with your device
 * @param myLid - your own LID
 * @param excludeZeroDevices - leave out phones
 * @returns the devices
 */
export declare const extractDeviceJids: (result: USyncQueryResultList[], myJid: string, myLid: string, excludeZeroDevices: boolean) => FullJid[];
/**
 * Gets pre-keys to upload, and makes and saves the missing ones. Never replaces a saved key: another process that
 * shares the store may have made it, and a session that was started with it needs its private half.
 *
 * @param state - your credentials and keys
 * @param count - how many you need
 * @returns the keys by ID, and the change to save in the credentials
 */
export declare const getNextPreKeys: ({ creds, keys }: AuthenticationState, count: number) => Promise<{
    update: Partial<AuthenticationCreds>;
    preKeys: {
        [id: string]: KeyPair;
    };
}>;
/**
 * Builds the stanza that uploads pre-keys.
 *
 * Apply `allocUpdate` to the credentials before you send it, so no ID is used twice. Apply `commitUpdate` only
 * after WhatsApp confirms the upload, or keys that failed to upload are never sent again.
 *
 * @param state - your credentials and keys
 * @param count - how many keys to upload
 * @returns the stanza, and the two changes for the credentials
 */
export declare const getNextPreKeysNode: (state: AuthenticationState, count: number) => Promise<{
    allocUpdate: Partial<AuthenticationCreds>;
    commitUpdate: Partial<AuthenticationCreds>;
    node: BinaryNode;
    /**
     * @deprecated Both halves merged, as returned before 7.1.0. Committing it
     * before the server confirms the upload can orphan the generated keys;
     * apply `allocUpdate` now and `commitUpdate` after the upload succeeds.
     */
    readonly update: Partial<AuthenticationCreds>;
}>;
