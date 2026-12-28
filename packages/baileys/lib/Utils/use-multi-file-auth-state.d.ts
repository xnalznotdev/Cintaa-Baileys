import type { AuthenticationState } from '../Types/index.js';
/**
 * Error thrown by {@link useMultiFileAuthState} when a JSON file on disk is
 * present but cannot be parsed — usually the result of a torn write from a
 * crash mid-rewrite. The original parse error is attached via `cause` and the
 * offending path is exposed so operators can recover the file.
 */
export declare class AuthFileCorruptError extends Error {
    /** The file. */
    readonly path: string;
    /** What went wrong when reading it. */
    readonly cause: unknown;
    constructor(path: string, cause: unknown);
}
/**
 * Keeps your credentials and keys in a folder, one file for each.
 *
 * Fine for trying things out. Don't use the same folder in two processes at once. A crash can't leave a
 * half-written file behind: files are written next to the old ones and then renamed.
 *
 * @param folder - the folder. It is made if it doesn't exist
 * @returns the state to pass as `auth`, and `saveCreds()` to call on `creds.update`
 * @throws {@link AuthFileCorruptError} if a file can't be read as JSON
 * @deprecated Use {@link useSqliteAuthState} in production: it is faster and safe across processes. Move your data
 * with {@link migrateAuthState}.
 */
export declare const useMultiFileAuthState: (folder: string) => Promise<{
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
}>;
