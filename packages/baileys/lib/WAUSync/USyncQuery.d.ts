import type { USyncQueryProtocol } from '../Types/USync.js';
import { type BinaryNode } from '../WABinary/index.js';
import { type USyncAddressingMode } from './Protocols/index.js';
import { USyncUser } from './USyncUser.js';
/** What WhatsApp says about one user. The data of each protocol is under its name. */
export type USyncQueryResultList = {
    [protocol: string]: unknown;
    /** The user's JID. */
    id: string;
    /** Their phone number JID, if WhatsApp sent it. */
    pn?: string;
};
/** Why the server didn't answer one protocol of a query. */
export type USyncProtocolError = {
    /** The error code. */
    code: number;
    /** WhatsApp's explanation. */
    text?: string;
    /** Seconds to wait before asking for this protocol again. */
    backoff?: number;
};
/** WhatsApp's answer to a {@link USyncQuery}. */
export type USyncQueryResult = {
    /** One entry per user. */
    list: USyncQueryResultList[];
    /** Not used yet. Always empty. */
    sideList: USyncQueryResultList[];
    /** Protocols the server refused, by name; their data is missing from `list`. */
    errors?: {
        [protocol: string]: USyncProtocolError;
    };
    /** Seconds after which the server wants a protocol's data refreshed, by name. */
    refresh?: {
        [protocol: string]: number;
    };
};
/**
 * A question to WhatsApp about some users, such as which devices they have. Send it with
 * `sock.executeUSyncQuery()`.
 */
export declare class USyncQuery {
    /** What to ask. */
    protocols: USyncQueryProtocol[];
    /** Who to ask about. */
    users: USyncUser[];
    /** Why you ask. `'interactive'` by default. */
    context: string;
    /** How to ask. `'query'` by default. */
    mode: string;
    constructor();
    /**
     * Changes how to ask.
     *
     * @param mode - for example `'query'` or `'delta'`
     * @returns the same query
     */
    withMode(mode: string): this;
    /**
     * Changes why you ask.
     *
     * @param context - for example `'interactive'`, `'background'` or `'message'`
     * @returns the same query
     */
    withContext(context: string): this;
    /**
     * Adds someone to ask about.
     *
     * @param user - the user
     * @returns the same query
     */
    withUser(user: USyncUser): this;
    /**
     * Reads WhatsApp's answer.
     *
     * @param result - the answer
     * @returns the data, or `undefined` if the answer isn't a result
     */
    parseUSyncQueryResult(result: BinaryNode | undefined): USyncQueryResult | undefined;
    /**
     * Asks for each user's devices, as `devices` in the result.
     *
     * @returns the same query
     */
    withDeviceProtocol(): this;
    /**
     * Asks whether each user is on WhatsApp, as `contact` in the result.
     *
     * @param addressingMode - `'lid'` to get LIDs
     * @returns the same query
     */
    withContactProtocol(addressingMode?: USyncAddressingMode): this;
    /**
     * Asks for each user's About text, as `status` in the result.
     *
     * @returns the same query
     */
    withStatusProtocol(): this;
    /**
     * Asks for each user's default timer for new chats, as `disappearing_mode` in the result.
     *
     * @returns the same query
     */
    withDisappearingModeProtocol(): this;
    /**
     * Asks for the profile of each bot, as `bot` in the result.
     *
     * @returns the same query
     */
    withBotProfileProtocol(): this;
    /**
     * Asks for each user's LID, as `lid` in the result.
     *
     * @returns the same query
     */
    withLIDProtocol(): this;
    /**
     * Asks for each user's username, as `username` in the result.
     *
     * @returns the same query
     */
    withUsernameProtocol(): this;
}
