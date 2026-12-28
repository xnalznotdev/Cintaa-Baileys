import type NodeCache from '@cacheable/node-cache';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
/** What was done about a changed security code. `action` tells which case it was. */
export type IdentityChangeResult = {
    action: 'no_identity_node';
} | {
    action: 'invalid_notification';
} | {
    action: 'skipped_companion_device';
    /** The device it was about. */
    device: number;
} | {
    action: 'skipped_self_primary';
} | {
    action: 'debounced';
} | {
    action: 'skipped_offline';
} | {
    action: 'skipped_no_session';
} | {
    action: 'session_refreshed';
} | {
    action: 'session_refresh_failed';
    /** The error. */
    error: unknown;
};
/** What {@link handleIdentityChange} needs from the socket. */
export type IdentityChangeContext = {
    /** Your own JID. */
    meId: string | undefined;
    /** Your own LID. */
    meLid: string | undefined;
    /** Tells whether there is a session with a contact. */
    validateSession: (jid: string) => Promise<{
        exists: boolean;
        reason?: string;
    }>;
    /** Makes a session. With `force`, also if there is one already. */
    assertSessions: (jids: string[], force?: boolean) => Promise<boolean>;
    /** Remembers the contacts handled a moment ago, so they aren't handled twice. */
    debounceCache: NodeCache<boolean>;
    /** Gets what was done. */
    logger: ILogger;
    /**
     * The contacts whose sessions are being made anew, so two changes at once don't collide. Pass the same set every
     * time. Without it, one is kept for each `debounceCache`.
     */
    inFlightRefreshes?: Set<string>;
    /**
     * Invoked right before `assertSessions` is called for an existing-session identity change.
     * Used to kick off fire-and-forget side effects (e.g. tctoken re-issuance) in the same
     * order WA Web does — i.e. before the E2E session is re-established.
     * Must not throw; implementations are responsible for their own error handling.
     */
    onBeforeSessionRefresh?: (jid: string) => void;
    /**
     * Invoked for every non-debounced primary identity change — including offline notifications
     * and peers without an existing 1:1 session — matching WAWebHandleIdentityChange ->
     * WAWebIdentityChangeApi.clearDeviceRecordForIdentityChange.
     */
    onIdentityChange?: (jid: string, info: {
        lid?: string;
        offline: boolean;
    }) => Promise<void> | void;
};
type HandlerContext = Omit<IdentityChangeContext, 'debounceCache'> & {
    debounceCache: {
        get(key: string): boolean | undefined;
        set(key: string, value: boolean): unknown;
    };
};
/**
 * Handles the notification that a contact's security code changed, usually because they reinstalled WhatsApp.
 * Makes a new session if there was one.
 *
 * @param node - the notification
 * @param ctx - your account, and how to make sessions
 * @returns what was done
 */
export declare function handleIdentityChange(node: BinaryNode, ctx: HandlerContext): Promise<IdentityChangeResult>;
export declare function handleIdentityChange(node: BinaryNode, ctx: IdentityChangeContext): Promise<IdentityChangeResult>;
export {};
