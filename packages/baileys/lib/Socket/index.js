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
    // cintaa-baileys extra helpers
    sock.sendCopyButton = async (jid, { title = "", text = "", footer = "", displayText = "Salin", copyCode = "" }, options = {}) => {
        return sock.relayMessage(jid, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: {
                        header: { title, hasMediaAttachment: false },
                        body: { text },
                        footer: { text: footer },
                        nativeFlowMessage: {
                            buttons: [{
                                    name: "cta_copy",
                                    buttonParamsJson: JSON.stringify({
                                        display_text: displayText,
                                        copy_code: String(copyCode)
                                    })
                                }]
                        }
                    }
                }
            }
        }, options);
    };
    sock.sendCarousel = async (jid, { title = "", text = "", footer = "", cards = [] }, options = {}) => {
        return sock.relayMessage(jid, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: {
                        header: { title, hasMediaAttachment: false },
                        body: { text },
                        footer: { text: footer },
                        carouselMessage: { cards }
                    }
                }
            }
        }, options);
    };
    sock.downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
        const fsMod = await import("fs");
        const { downloadContentFromMessage } = await import("../Utils/messages-media.js");
        const _mKey = Object.keys(message?.message || {})[0] || "";
        const msg = message?.msg || (_mKey ? message?.message?.[_mKey] : undefined) || message;
        const mime = msg?.mimetype || "";
        const messageType = (msg?.mtype || mime.split("/")[0] || "document").replace(/Message/gi, "");
        const stream = await downloadContentFromMessage(msg, messageType);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }
        const ext = mime.split("/")[1]?.split(";")[0] || "bin";
        const trueFileName = attachExtension ? filename + "." + ext : filename;
        fsMod.writeFileSync(trueFileName, buffer);
        return trueFileName;
    };
    // cintaa-baileys utility helpers
    sock.decodeJid = (jid) => {
        if (!jid)
            return jid;
        if (/:d+@/gi.test(jid)) {
            const parts = jid.split(":");
            const server = parts[1]?.split("@")[1];
            if (parts[0] && server)
                return parts[0] + "@" + server;
        }
        return jid;
    };
    sock.parseMention = (text = "") => {
        return [...text.matchAll(/@([0-9]{5,16}|0)/g)].map((v) => v[1] + "@s.whatsapp.net");
    };
    sock.sendTextWithMentions = async (jid, text, quoted, options = {}) => {
        const mentions = sock.parseMention(text);
        return sock.sendMessage(jid, { text, mentions, ...options }, { quoted });
    };
    sock.sendButton = async (jid, { title = "", text = "", footer = "", buttons = [] }, options = {}) => {
        const nativeButtons = buttons.map((b) => {
            if (b?.name && b?.buttonParamsJson)
                return b;
            if (b?.url) {
                return {
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                        display_text: b.text || b.displayText || "Buka Link",
                        url: b.url,
                        merchant_url: b.url
                    })
                };
            }
            if (b?.copyCode) {
                return {
                    name: "cta_copy",
                    buttonParamsJson: JSON.stringify({
                        display_text: b.text || b.displayText || "Salin",
                        copy_code: String(b.copyCode)
                    })
                };
            }
            if (b?.phoneNumber) {
                return {
                    name: "cta_call",
                    buttonParamsJson: JSON.stringify({
                        display_text: b.text || b.displayText || "Hubungi",
                        phone_number: b.phoneNumber
                    })
                };
            }
            return {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                    display_text: b?.text || b?.displayText || "Tombol",
                    id: b?.id || b?.buttonId || ""
                })
            };
        });
        return sock.relayMessage(jid, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: {
                        header: { title, hasMediaAttachment: false },
                        body: { text },
                        footer: { text: footer },
                        nativeFlowMessage: { buttons: nativeButtons }
                    }
                }
            }
        }, options);
    };
    sock.sendMedia = async (jid, source, caption = "", quoted = undefined, options = {}) => {
        const media = Buffer.isBuffer(source)
            ? source
            : /^https?:\/\//i.test(String(source))
                ? { url: String(source) }
                : { url: String(source) };
        const srcStr = String(source).toLowerCase();
        if (/\.(png|jpe?g|webp|gif)(\?.*)?$/.test(srcStr)) {
            return sock.sendMessage(jid, { image: media, caption, ...options }, { quoted });
        }
        if (/\.(mp4|mkv|mov|webm)(\?.*)?$/.test(srcStr)) {
            return sock.sendMessage(jid, { video: media, caption, ...options }, { quoted });
        }
        if (/\.(mp3|ogg|wav|m4a)(\?.*)?$/.test(srcStr)) {
            return sock.sendMessage(jid, { audio: media, ...options }, { quoted });
        }
        return sock.sendMessage(jid, { document: media, caption, fileName: "file", ...options }, { quoted });
    };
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
