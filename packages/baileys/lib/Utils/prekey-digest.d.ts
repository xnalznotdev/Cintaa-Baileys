import type { AuthenticationCreds, SignalKeyStore } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
type PreKeyDigestDeps = {
    creds: AuthenticationCreds;
    keys: Pick<SignalKeyStore, 'get'>;
    logger: ILogger;
    query: (node: BinaryNode) => Promise<BinaryNode>;
    /** uploads new keys, unless they aren't needed any more when its turn comes */
    repairPreKeys: (isStillNeeded: () => boolean) => Promise<void>;
    /** a number that differs for each connection, or `undefined` while there is none */
    getConnection: () => number | undefined;
};
/**
 * The IDs a repair starts at. Another process with the same keys may repair at this moment, and the store cannot
 * reserve IDs for one of them. So it continues at a random higher ID, where the two don't write over each other's keys.
 * A whole batch that never arrived is sent again instead, so repairs that fail don't fill the store.
 */
export declare const reserveRepairPreKeyIds: ({ nextPreKeyId, firstUnuploadedPreKeyId }: AuthenticationCreds, count: number, random?: (min: number, max: number) => number) => Partial<AuthenticationCreds>;
/**
 * Makes the check of the keys the server holds for this device. Other devices start sessions with those keys, so
 * when they aren't the local ones, messages to this device cannot be decrypted.
 */
export declare const makePreKeyDigestCheck: ({ creds, keys, logger, query, repairPreKeys, getConnection }: PreKeyDigestDeps) => () => Promise<void>;
export {};
