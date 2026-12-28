/**
 * Runs a function outside of any key store transaction. A timer started in one would keep everything the transaction
 * read and wrote in memory for as long as it runs.
 */
export declare const runOutsideContext: <R, TArgs extends any[]>(fn: (...args: TArgs) => R, ...args: TArgs) => R;
