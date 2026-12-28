import type BetterSqlite3Module from 'better-sqlite3';
import type { AuthenticationState } from '../Types/index.js';
/** A live `better-sqlite3` database handle (the instance type, not the constructor). */
type BetterSqliteDatabase = BetterSqlite3Module.Database;
/** The constructor exposed by `better-sqlite3`'s `export =` default. */
type BetterSqliteConstructor = typeof BetterSqlite3Module;
/** The SQLite drivers `useSqliteAuthState` can run on. */
export type SqliteAuthStateDriver = 'better-sqlite3' | 'node:sqlite' | 'bun:sqlite';
/**
 * The parts of a `node:sqlite` `DatabaseSync` handle this adapter uses.
 * Declared here because the package's `@types/node` baseline (Node 20)
 * has no `node:sqlite` types; a real `DatabaseSync` fits this shape.
 */
export interface NodeSqliteDatabase {
    /** Whether a transaction is open; present from Node 22.16. */
    readonly isTransaction?: boolean;
    /** Runs SQL without returning rows. */
    exec(sql: string): void;
    /** Prepares a statement. */
    prepare(sql: string): NodeSqliteStatement;
    /** Closes the database. */
    close(): void;
}
interface NodeSqliteStatement {
    get(...params: unknown[]): unknown;
    run(...params: unknown[]): unknown;
    iterate(...params: unknown[]): Iterator<unknown>;
}
type NodeSqliteConstructor = new (path: string) => NodeSqliteDatabase;
/**
 * The parts of a `bun:sqlite` `Database` handle this adapter uses. Declared
 * here so the package needs no Bun types; a real Bun `Database` fits this
 * shape. Bun reports an open transaction as `inTransaction` where
 * `node:sqlite` uses `isTransaction`.
 */
export interface BunSqliteDatabase {
    /** Whether a transaction is open. */
    readonly inTransaction: boolean;
    /** Runs SQL without returning rows. */
    exec(sql: string): void;
    /** Prepares a statement. */
    prepare(sql: string): NodeSqliteStatement;
    /**
     * Bun names this parameter `throwOnError` ("throw if in use"). Passing
     * `true` also finalizes retained prepared statements and releases the
     * file in current Bun, but that release is observed behaviour, not what
     * Bun's docs promise — do not "simplify" callers back to a plain
     * `close()`, which leaves retained statements and the native
     * connection alive.
     */
    close(throwOnError?: boolean): void;
}
type BunSqliteConstructor = new (path: string) => BunSqliteDatabase;
/** A pre-opened handle from any supported driver. */
type SqliteDatabaseHandle = BetterSqliteDatabase | NodeSqliteDatabase | BunSqliteDatabase;
/**
 * Module loaders, kept in one object so the fallback order can be tested
 * without uninstalling packages. Only meant for those tests. Without the
 * `internal` tag, as builds strip what has it and 7.3.0 already exports this.
 */
export declare const sqliteDriverLoaders: {
    'better-sqlite3': () => Promise<BetterSqliteConstructor>;
    'node:sqlite': () => Promise<NodeSqliteConstructor>;
    'bun:sqlite': () => Promise<BunSqliteConstructor>;
};
type SqliteAuthStateOptions = {
    /**
     * Filesystem path to the SQLite database file. The file will be created if
     * it does not exist. Use `':memory:'` for an in-process ephemeral store
     * (useful in tests).
     */
    dbPath: string;
    /**
     * Which SQLite driver opens `dbPath`. When omitted, Bun uses its built-in
     * `bun:sqlite`; elsewhere `better-sqlite3` is used if it can be imported,
     * otherwise `node:sqlite`. Every driver reads and writes the same file
     * format and schema.
     */
    driver?: SqliteAuthStateDriver;
    /**
     * A pre-opened handle to use instead of opening `dbPath`: a
     * `better-sqlite3` `Database`, a `node:sqlite` `DatabaseSync`, or a
     * `bun:sqlite` `Database`. The driver is detected from the handle, and
     * `close()` still closes it.
     */
    database?: SqliteDatabaseHandle;
};
/**
 * Keeps your credentials and keys in one SQLite file. Safe to use from several processes, and each change is saved
 * completely or not at all.
 *
 * To move an existing `useMultiFileAuthState()` folder here, see {@link migrateAuthState}.
 *
 * @param opts - where the file is, and which SQLite driver to use
 * @returns the state to pass as `auth`, `saveCreds()` to call on `creds.update`, and `close()` to close the file
 */
export declare function useSqliteAuthState(opts: SqliteAuthStateOptions): Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
    close: () => void;
}>;
/** The accounts of one SQLite file, see {@link openSqliteAuthStore}. */
export interface SqliteAuthStore {
    /**
     * Opens an account, or starts a new one that has to be paired.
     *
     * Opening it again while it is open, for example to reconnect, gives a state with the same `creds` object. Each
     * state has its own `close()`, so a late `close()` for the old socket doesn't affect the new one. Stop the old
     * socket first, as it would go on changing the same credentials.
     *
     * @param accountId - your name for the account
     * @returns the same as {@link useSqliteAuthState}. `close()` closes only this state, not the file. After it, the
     * state refuses every call.
     */
    account(accountId: string): ReturnType<typeof useSqliteAuthState>;
    /**
     * Lists the accounts with saved credentials.
     *
     * @returns their IDs, sorted
     */
    listAccounts(): Promise<string[]>;
    /**
     * Deletes the credentials and all keys of an account. States of it that this store has open refuse every call from
     * then on. Another store or process that has the account open doesn't notice. The account has to be paired again.
     *
     * @param accountId - the account to delete
     * @returns whether there was anything to delete
     */
    deleteAccount(accountId: string): Promise<boolean>;
    /**
     * Copies an account from its own `useSqliteAuthState()` file into this store, all of it or nothing. Disconnect and
     * close the account first: a change made during or after the copy is only in the old file. Keep the old file until
     * the account works from the store, then delete it, and never connect from both. If the account is in the store's own
     * file, keep that file.
     *
     * Nothing else in the process runs during the copy, so import before you open sockets.
     *
     * Running it again does nothing once the account was copied. If the old file changed since then, it throws, because
     * only you know which of the two was used last. If it was the old file, call `deleteAccount()` and import again.
     * Otherwise go on with the account in the store.
     *
     * @param opts - the account's own file, and its ID in the store
     * @returns whether the account was copied by this call, and how many keys
     * @throws `Error` if the file has no credentials or a record that can't be decoded, or if the ID is in use already
     */
    importAccount(opts: {
        /** Path of the account's own file. */
        dbPath: string;
        /** The account's ID in the store. */
        accountId: string;
    }): Promise<{
        migrated: boolean;
        keys: number;
    }>;
    /** Closes the file. All states of its accounts refuse every call from then on. */
    close(): void;
}
/**
 * Keeps many accounts in one SQLite file, with one connection. Open the file once, and get every account from the
 * returned store. For a file with one account use {@link useSqliteAuthState}.
 *
 * Everything that opens the file has to use the same SQLite driver. Don't move, replace or delete the file while it is
 * open.
 *
 * @param opts - where the file is, and which SQLite driver to use
 * @returns the store
 * @example
 * ```ts
 * const store = await openSqliteAuthStore({ dbPath: './sessions.db' })
 * const { state, saveCreds } = await store.account('alice')
 * const sock = makeWASocket({ auth: state })
 * sock.ev.on('creds.update', saveCreds)
 * ```
 */
export declare function openSqliteAuthStore(opts: {
    /** Path of the file, created when missing. `':memory:'` keeps nothing after `close()`, which is handy in tests. */
    dbPath: string;
    /** Which SQLite driver to use, chosen as in {@link useSqliteAuthState} by default. */
    driver?: SqliteAuthStateDriver;
}): Promise<SqliteAuthStore>;
export {};
