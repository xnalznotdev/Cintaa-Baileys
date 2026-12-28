export declare const makeMutex: () => {
    mutex<T>(code: () => Promise<T> | T): Promise<T>;
};
export type Mutex = ReturnType<typeof makeMutex>;
export type KeyedMutex = {
    /** Run `task` after earlier tasks with the same key, and after any earlier unkeyed call. */
    mutex<T>(key: string, task: () => Promise<T> | T): Promise<T>;
    /**
     * @deprecated Pass a key, or use `exclusive(task)` for work that must wait for every key,
     * the single-lock behavior these mutexes had before 7.1.0.
     */
    mutex<T>(task: () => Promise<T> | T): Promise<T>;
    /**
     * Run `task` after every earlier task, keyed or not; tasks that arrive later wait for it.
     * Use it to drain in-flight work, e.g. flushing buffered events before a socket ends.
     */
    exclusive<T>(task: () => Promise<T> | T): Promise<T>;
};
/** A keyed mutex that can also take several keys at once, for the lock manager */
export type MultiKeyMutex = KeyedMutex & {
    /** whether a task with this key would start right away */
    isFree(key: string): boolean;
    /**
     * Runs `task` with all these keys at once. Only call it when all are free, with no `await` in between. Later tasks
     * with any of the keys wait for it as for any other.
     */
    withFreeKeys<T>(keys: readonly string[], task: () => Promise<T> | T): Promise<T>;
};
export declare const makeMultiKeyMutex: () => MultiKeyMutex;
export declare const makeKeyedMutex: () => KeyedMutex;
