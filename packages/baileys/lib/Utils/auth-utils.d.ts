import type { AuthenticationCreds, CacheStore, SignalKeyStore, SignalKeyStoreWithRecordTransaction, TransactionCapabilityOptions } from '../Types/index.js';
import type { ILogger } from './logger.js';
/**
 * Puts a cache in front of a key store, so keys aren't read from disk or a database every time. Changes are
 * written to the store first, then to the cache.
 *
 * @param store - the key store
 * @param logger - gets cache hits
 * @param _cache - the cache to use; by default one in memory that forgets keys after a while
 * @returns the key store to pass as `auth.keys`
 */
export declare function makeCacheableSignalKeyStore(store: SignalKeyStore, logger?: ILogger, _cache?: CacheStore): SignalKeyStore;
/**
 * Adds transactions to a key store. Changes made inside one are saved with a single `set()` at the end, and another
 * transaction of the same kind on the same records waits. Whether a failed save can leave some of the changes behind
 * depends on the store. The socket does this for you.
 *
 * @param state - the key store
 * @param logger - gets warnings
 * @param options - how often to try to save, and how long to wait in between
 * @returns the key store with `transaction()` and `transactWith()`
 */
export declare const addTransactionCapability: (state: SignalKeyStore, logger: ILogger, { maxCommitRetries, delayBetweenTriesMs }: TransactionCapabilityOptions) => SignalKeyStoreWithRecordTransaction;
/**
 * Gives your own JID.
 *
 * @param creds - your credentials
 * @returns the JID
 * @throws `Boom` 401 if no phone is linked yet
 */
export declare const assertMeId: (creds: AuthenticationCreds) => string;
/**
 * Makes credentials for a bot that isn't linked to a phone yet.
 *
 * @returns the credentials
 */
export declare const initAuthCreds: () => AuthenticationCreds;
