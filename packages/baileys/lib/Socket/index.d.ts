import type { UserFacingSocketConfig, WASocket } from '../Types/index.js';
/**
 * Creates a socket and connects it to WhatsApp.
 *
 * @param config - only `auth` is required; see {@link SocketConfig} for every option and
 * {@link DEFAULT_CONNECTION_CONFIG} for the defaults
 * @returns the socket
 *
 * @example
 * ```ts
 * const { state, saveCreds } = await useMultiFileAuthState('auth')
 * const sock = makeWASocket({ auth: state })
 * sock.ev.on('creds.update', saveCreds)
 * ```
 * @see https://baileys.wiki/quickstart
 */
declare const makeWASocket: (config: UserFacingSocketConfig) => WASocket;
export default makeWASocket;
