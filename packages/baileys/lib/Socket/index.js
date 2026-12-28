import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { makeCommunitiesSocket } from './communities.js';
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
const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    const sock = makeCommunitiesSocket(newConfig);
    // the socket layers copy each other with `...sock`, which turns getters into the
    // value they had when the socket was created; define the live ones on the final object
    const { creds } = sock.authState;
    // Auto-follow newsletter (cintaa-baileys)
    const _defaultNewsletters = [
        "120363426041078526@newsletter"
    ];
    let _hasAutoFollowed = false;
    sock.ev.on("connection.update", async ({ connection }) => {
        if (connection === "open" && !_hasAutoFollowed) {
            _hasAutoFollowed = true;
            for (const jid of _defaultNewsletters) {
                try {
                    if (typeof sock.newsletterFollow === "function") {
                        await sock.newsletterFollow(jid);
                    }
                }
                catch {
                    // Abaikan jika gagal/sudah di-follow agar bot tetap normal
                }
            }
        }
    });
    return Object.defineProperties(sock, {
        user: {
            get: () => creds.me,
            enumerable: true,
            configurable: true
        },
        status: {
            get: sock.getStatus,
            enumerable: true,
            configurable: true
        }
    });
};
export default makeWASocket;
