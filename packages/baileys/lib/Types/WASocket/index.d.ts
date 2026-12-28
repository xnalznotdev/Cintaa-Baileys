import type { WASocketAccount } from './account.js';
import type { WASocketAdvanced } from './advanced.js';
import type { WASocketBusiness } from './business.js';
import type { WASocketCalls } from './calls.js';
import type { WASocketChats } from './chats.js';
import type { WASocketCommunities } from './communities.js';
import type { WASocketConnection } from './connection.js';
import type { WASocketGroups } from './groups.js';
import type { WASocketMessages } from './messages.js';
import type { WASocketNewsletters } from './newsletters.js';
export type * from './account.js';
export type * from './advanced.js';
export type * from './business.js';
export type * from './calls.js';
export type * from './communities.js';
export type * from './connection.js';
export type * from './chats.js';
export type * from './groups.js';
export type * from './messages.js';
export type * from './newsletters.js';
/**
 * A connection to WhatsApp, made with `makeWASocket()`. Its methods are grouped by what they are for:
 *
 * - {@link WASocketConnection}: connecting, logging in, and events
 * - {@link WASocketMessages}: messages, receipts, media and history
 * - {@link WASocketChats}: chat settings, presence, and looking people up
 * - {@link WASocketGroups}, {@link WASocketCommunities} and {@link WASocketNewsletters} (channels)
 * - {@link WASocketAccount}: your profile, username and privacy
 * - {@link WASocketBusiness}: catalog, labels, quick replies and chat assignments
 * - {@link WASocketCalls}: call links and incoming calls
 * - {@link WASocketAdvanced}: the low-level parts
 *
 * Use the groups to say what your own code needs, for example
 * `function greet(sock: Pick<WASocket, 'sendMessage'>, jid: string)`.
 */
export type WASocket = WASocketConnection & WASocketMessages & WASocketChats & WASocketGroups & WASocketCommunities & WASocketNewsletters & WASocketAccount & WASocketBusiness & WASocketCalls & WASocketAdvanced;
