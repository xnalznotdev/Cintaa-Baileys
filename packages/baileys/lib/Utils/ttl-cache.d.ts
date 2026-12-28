import type { PossiblyExtendedCacheStore } from '../Types/index.js';
/** Shared counter for a sweep pass so caches only yield once per batch instead of per entry. */
export type SweepBudget = {
    remaining: number;
};
/** Something that drops what has expired when asked. Returns a generator only when it must pause mid-cache. */
type Expiring = {
    expire(now: number, budget?: SweepBudget): Generator<void> | void;
};
/** Has the shared timer drop what expires in `cache`, until {@link stopExpiring} */
export declare const startExpiring: (cache: Expiring) => void;
export declare const stopExpiring: (cache: Expiring) => void;
/**
 * A cache whose entries expire, for one socket. It takes the place of a `NodeCache` with `useClones: false`, but takes
 * next to no memory and no timer of its own while it is empty. Like `NodeCache` it has no limit on the number of entries.
 *
 * It uses the monotonic clock, so changing the system time doesn't expire entries early or keep them for longer.
 */
export declare class TtlCache<V = unknown> implements PossiblyExtendedCacheStore, Expiring {
    private readonly options;
    private entries;
    /** Whether something here can expire. A sweep starts with `false` and finds out again. */
    private canExpire;
    /** @param options - `stdTTL` in seconds (0 keeps entries until deleted); `updateAgeOnGet` starts the time of an entry again on reads */
    constructor(options: {
        stdTTL: number;
        updateAgeOnGet?: boolean;
    });
    get size(): number;
    get<T = V>(key: string): T | undefined;
    /** @param ttl - how long this entry stays, in seconds, instead of `stdTTL` */
    set<T = V>(key: string, value: T, ttl?: number): boolean;
    del(key: string): 0 | 1;
    mget<T = V>(keys: string[]): Promise<Record<string, T | undefined>>;
    mset<T = V>(entries: {
        key: string;
        value: T;
    }[]): boolean;
    mdel(keys: string[]): number;
    flushAll(): void;
    close(): void;
    expire(now: number, budget?: SweepBudget): Generator<void> | void;
    private expireChunked;
    private stopIfDone;
    private releaseIfEmpty;
}
export {};
