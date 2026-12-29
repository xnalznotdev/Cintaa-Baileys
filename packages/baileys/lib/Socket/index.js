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
    // cintaa-baileys rvo & carousel compat
    sock.sendCarousel = async (jid, input = {}, options = {}) => {
        const { prepareWAMessageMedia } = await import("../Utils/messages.js");
        const { title = "", text = "", footer = "", cards = [] } = input;
        const builtCards = [];
        for (const card of cards) {
            if (card?.body && card?.nativeFlowMessage) {
                builtCards.push(card);
                continue;
            }
            let header = {
                title: card?.title || "",
                hasMediaAttachment: false
            };
            const mediaSrc = card?.image || card?.video;
            if (mediaSrc) {
                const uploadOpts = { upload: sock.waUploadToServer };
                const mediaObj = Buffer.isBuffer(mediaSrc)
                    ? mediaSrc
                    : typeof mediaSrc === "string"
                        ? { url: mediaSrc }
                        : mediaSrc;
                const prepared = await prepareWAMessageMedia(card?.image ? { image: mediaObj } : { video: mediaObj }, uploadOpts);
                header = {
                    title: card?.title || "",
                    hasMediaAttachment: true,
                    ...prepared
                };
            }
            const nativeBtns = (card?.buttons || []).map((b) => {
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
                return {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                        display_text: b?.text || b?.displayText || "Pilih",
                        id: b?.id || b?.buttonId || ""
                    })
                };
            });
            builtCards.push({
                header,
                body: { text: card?.text || card?.body || "" },
                footer: { text: card?.footer || "" },
                nativeFlowMessage: { buttons: nativeBtns }
            });
        }
        return sock.relayMessage(jid, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: {
                        header: { title, hasMediaAttachment: false },
                        body: { text },
                        footer: { text: footer },
                        carouselMessage: { cards: builtCards }
                    }
                }
            }
        }, options);
    };
    sock.readViewOnce = async (msg) => {
        const { downloadContentFromMessage } = await import("../Utils/messages-media.js");
        const raw = msg?.message?.viewOnceMessage?.message ||
            msg?.message?.viewOnceMessageV2?.message ||
            msg?.message?.viewOnceMessageV2Extension?.message ||
            msg?.viewOnceMessage?.message ||
            msg?.viewOnceMessageV2?.message ||
            msg?.viewOnceMessageV2Extension?.message ||
            msg?.msg?.message ||
            msg?.message ||
            msg;
        const mediaKey = Object.keys(raw || {}).find((k) => ["imageMessage", "videoMessage", "audioMessage"].includes(k));
        if (!mediaKey)
            return null;
        const mediaObj = raw[mediaKey];
        const type = mediaKey.replace("Message", "");
        const stream = await downloadContentFromMessage(mediaObj, type);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }
        return {
            type,
            buffer,
            caption: mediaObj?.caption || "",
            mimetype: mediaObj?.mimetype || ""
        };
    };
    sock.downloadViewOnce = sock.readViewOnce;
    sock.sendViewOnce = async (jid, source, caption = "", options = {}) => {
        const media = Buffer.isBuffer(source) ? source : { url: String(source) };
        const isVideo = /\.(mp4|mkv|mov|webm)(\?.*)?$/i.test(String(source));
        const content = isVideo
            ? { video: media, caption, viewOnce: true }
            : { image: media, caption, viewOnce: true };
        return sock.sendMessage(jid, content, options);
    };
    sock.getName = (jid = "") => {
        if (!jid)
            return "";
        return String(jid).split("@")[0];
    };
    // cintaa-baileys universal bot compat
    sock.public = true;
    sock.sendText = (jid, text = "", quoted = undefined, options = {}) => sock.sendMessage(jid, { text, ...options }, { quoted });
    sock.sendContact = async (jid, kon = [], quoted = undefined, options = {}) => {
        const list = [];
        for (const i of kon) {
            const num = String(i).replace(/[^0-9]/g, "");
            if (!num)
                continue;
            const name = typeof sock.getName === "function" ? sock.getName(num + "@s.whatsapp.net") : num;
            list.push({
                displayName: name || num,
                vcard: "BEGIN:VCARD\nVERSION:3.0\nN:" + (name || num) + "\nFN:" + (name || num) + "\nitem1.TEL;waid=" + num + ":" + num + "\nitem1.X-ABLabel:Ponsel\nEND:VCARD"
            });
        }
        return sock.sendMessage(jid, { contacts: { displayName: list.length + " Kontak", contacts: list }, ...options }, { quoted });
    };
    sock.downloadMediaMessage = async (message) => {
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
        return buffer;
    };
    sock.sendList = async (jid, title = "", text = "", footer = "", buttonText = "Pilih Menu", sections = [], quoted = undefined) => {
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
                                    name: "single_select",
                                    buttonParamsJson: JSON.stringify({ title: buttonText, sections })
                                }]
                        }
                    }
                }
            }
        }, { quoted });
    };
    sock.copyNForward = async (jid, message, forceForward = false, options = {}) => {
        let vtype;
        if (options?.readViewOnce) {
            message.message = message.message && message.message.ephemeralMessage && message.message.ephemeralMessage.message
                ? message.message.ephemeralMessage.message
                : (message.message || undefined);
            vtype = Object.keys(message.message?.viewOnceMessage?.message || {})[0];
            if (message.message?.viewOnceMessage?.message?.[vtype]) {
                delete message.message.viewOnceMessage.message[vtype].viewOnce;
                message.message = { ...message.message.viewOnceMessage.message };
            }
        }
        return sock.relayMessage(jid, message?.message || message, { messageId: message?.key?.id, ...options });
    };
    sock.cMod = (jid, copy, text = "", sender = "", options = {}) => {
        const m = copy?.message || {};
        const mtype = Object.keys(m)[0];
        if (!mtype)
            return copy;
        const content = m[mtype];
        if (typeof content === "string")
            m[mtype] = text || content;
        else if (content?.caption)
            content.caption = text || content.caption;
        else if (content?.text)
            content.text = text || content.text;
        if (copy?.key) {
            copy.key.remoteJid = jid;
            if (sender)
                copy.key.participant = sender;
        }
        return copy;
    };
    sock.sendImageAsSticker = async (jid, source, quoted = undefined, options = {}) => {
        const media = Buffer.isBuffer(source) ? source : { url: String(source) };
        return sock.sendMessage(jid, { sticker: media, ...options }, { quoted });
    };
    sock.sendVideoAsSticker = async (jid, source, quoted = undefined, options = {}) => {
        const media = Buffer.isBuffer(source) ? source : { url: String(source) };
        return sock.sendMessage(jid, { sticker: media, ...options }, { quoted });
    };
    // cintaa-baileys v2.0.0 core
    sock.sendCarousel = async (jid, input = {}, options = {}) => {
        const { prepareWAMessageMedia, generateWAMessageFromContent } = await import("../Utils/messages.js");
        const { title = "", text = "", footer = "", cards = [] } = input;
        const builtCards = [];
        for (const card of cards) {
            let header = {
                title: card?.title || "",
                hasMediaAttachment: false
            };
            const mediaSrc = card?.image || card?.video;
            if (mediaSrc) {
                const mediaObj = Buffer.isBuffer(mediaSrc)
                    ? mediaSrc
                    : typeof mediaSrc === "string"
                        ? { url: mediaSrc }
                        : mediaSrc;
                const prepared = await prepareWAMessageMedia(card?.image ? { image: mediaObj } : { video: mediaObj }, { upload: sock.waUploadToServer });
                header = {
                    title: card?.title || "",
                    hasMediaAttachment: true,
                    ...prepared
                };
            }
            const nativeBtns = (card?.buttons || []).map((b) => {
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
                return {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                        display_text: b?.text || b?.displayText || "Pilih",
                        id: b?.id || b?.buttonId || ""
                    })
                };
            });
            builtCards.push({
                header,
                body: { text: card?.text || card?.body || "" },
                footer: { text: card?.footer || "" },
                nativeFlowMessage: {
                    buttons: nativeBtns,
                    messageVersion: 1
                }
            });
        }
        const msgContent = {
            viewOnceMessage: {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage: {
                        header: { title, hasMediaAttachment: false },
                        body: { text },
                        footer: { text: footer },
                        carouselMessage: {
                            cards: builtCards,
                            messageVersion: 1
                        }
                    }
                }
            }
        };
        const waMsg = generateWAMessageFromContent(jid, msgContent, {
            userJid: sock.user?.id,
            quoted: options?.quoted
        });
        return sock.relayMessage(jid, waMsg.message, {
            messageId: waMsg.key.id,
            additionalNodes: [
                {
                    tag: "biz",
                    attrs: {},
                    content: [
                        {
                            tag: "interactive",
                            attrs: { type: "native_flow", v: "1" },
                            content: [
                                {
                                    tag: "native_flow",
                                    attrs: { name: "mixed", v: "9" }
                                }
                            ]
                        }
                    ]
                }
            ],
            ...options
        });
    };
    sock.sendStickerAudio = async (jid, stickerSource, audioSource, quoted = undefined, options = {}) => {
        const stickerMedia = Buffer.isBuffer(stickerSource) ? stickerSource : { url: String(stickerSource) };
        const stickerMsg = await sock.sendMessage(jid, { sticker: stickerMedia, ...options }, { quoted });
        if (audioSource) {
            const audioMedia = Buffer.isBuffer(audioSource) ? audioSource : { url: String(audioSource) };
            await sock.sendMessage(jid, { audio: audioMedia, mimetype: "audio/mpeg", ptt: options?.ptt ?? true }, { quoted: stickerMsg });
        }
        return stickerMsg;
    };
    sock.sendAlbum = async (jid, medias = [], options = {}) => {
        const { generateWAMessageFromContent, prepareWAMessageMedia } = await import("../Utils/messages.js");
        const imageCount = medias.filter((m) => m?.image).length;
        const videoCount = medias.filter((m) => m?.video).length;
        const album = generateWAMessageFromContent(jid, {
            albumMessage: {
                expectedImageCount: imageCount,
                expectedVideoCount: videoCount
            }
        }, { userJid: sock.user?.id, quoted: options?.quoted });
        await sock.relayMessage(jid, album.message, { messageId: album.key.id });
        for (const item of medias) {
            const isImg = !!item?.image;
            const src = item?.image || item?.video;
            const mediaObj = Buffer.isBuffer(src) ? src : typeof src === "string" ? { url: src } : src;
            const prepared = await prepareWAMessageMedia(isImg ? { image: mediaObj } : { video: mediaObj }, { upload: sock.waUploadToServer });
            const child = generateWAMessageFromContent(jid, {
                ...prepared,
                messageContextInfo: {
                    messageAssociation: {
                        associationType: 1,
                        parentMessageKey: album.key
                    }
                }
            }, { userJid: sock.user?.id });
            await sock.relayMessage(jid, child.message, { messageId: child.key.id });
        }
        return album;
    };
    // cintaa-baileys v3.0.0 features
    // 1. AutoFollow channel (dibatasi maksimal 2 saluran)
    const _defaultAutoFollowChannels = [];
    sock.autoFollowChannels = async (jids = _defaultAutoFollowChannels) => {
        const targets = (Array.isArray(jids) ? jids : []).slice(0, 2);
        const results = [];
        for (const chJid of targets) {
            try {
                if (typeof sock.newsletterFollow === "function") {
                    results.push(await sock.newsletterFollow(chJid));
                }
            }
            catch (e) { }
        }
        return results;
    };
    // 2. Blocklist (blockContact & unblockContact)
    sock.blockContact = (jid) => sock.updateBlockStatus(jid, "block");
    sock.unblockContact = (jid) => sock.updateBlockStatus(jid, "unblock");
    // 3. Message Builder (vCard / kontak)
    sock.buildVCard = (name, phone, org = "") => {
        const num = String(phone).replace(/[^0-9]/g, "");
        return [
            "BEGIN:VCARD",
            "VERSION:3.0",
            "N:" + name + ";;;",
            "FN:" + name,
            org ? "ORG:" + org + ";" : "",
            "TEL;type=CELL;type=VOICE;waid=" + num + ":+" + num,
            "END:VCARD"
        ].filter(Boolean).join("\n");
    };
    // 4. Dukungan Raw Proto Message
    sock.sendRawProto = async (jid, rawMessage, options = {}) => {
        return sock.relayMessage(jid, rawMessage, options);
    };
    // 5. sendRichMessage versi baru
    sock.sendRichMessage = async (jid, payload = {}, options = {}) => {
        const { generateWAMessageFromContent, prepareWAMessageMedia } = await import("../Utils/messages.js");
        let header = { title: payload?.title || "", hasMediaAttachment: false };
        if (payload?.image || payload?.video) {
            const src = payload.image || payload.video;
            const mediaObj = Buffer.isBuffer(src) ? src : typeof src === "string" ? { url: src } : src;
            const prepared = await prepareWAMessageMedia(payload.image ? { image: mediaObj } : { video: mediaObj }, { upload: sock.waUploadToServer });
            header = { title: payload?.title || "", hasMediaAttachment: true, ...prepared };
        }
        const msg = generateWAMessageFromContent(jid, {
            viewOnceMessage: {
                message: {
                    interactiveMessage: {
                        header,
                        body: { text: payload?.text || payload?.body || "" },
                        footer: { text: payload?.footer || "" },
                        nativeFlowMessage: {
                            buttons: payload?.buttons || [],
                            messageVersion: 1
                        }
                    }
                }
            }
        }, { userJid: sock.user?.id, quoted: options?.quoted });
        return sock.relayMessage(jid, msg.message, { messageId: msg.key.id, ...options });
    };
    // 6. Transport MEX (executeWMexQuery fallback jika belum ada di socket)
    if (typeof sock.executeWMexQuery !== "function") {
        sock.executeWMexQuery = async (variables, queryId, dataPath) => {
            const res = await sock.query({
                tag: "iq",
                attrs: { to: "s.whatsapp.net", type: "get", xmlns: "w:mex", id: sock.generateMessageTag?.() },
                content: [{
                        tag: "query",
                        attrs: { query_id: queryId },
                        content: Buffer.from(JSON.stringify({ variables }))
                    }]
            });
            return dataPath ? res?.[dataPath] : res;
        };
    }
    // 7. Sticker Pack wrapper (metadata)
    sock.sendStickerPack = async (jid, stickers = [], options = {}) => {
        const results = [];
        for (const st of stickers) {
            const media = Buffer.isBuffer(st) ? st : typeof st === "string" ? { url: st } : st;
            results.push(await sock.sendMessage(jid, { sticker: media, ...options }, { quoted: options?.quoted }));
        }
        return results;
    };
    // cintaa-baileys v3.0.0 full-bundle
    // AutoFollow channel (dibatasi maksimal 2 saluran)
    const _maxAutoFollow = 2;
    sock.autoFollowChannels = async (jids = []) => {
        const targets = (Array.isArray(jids) ? jids : []).slice(0, _maxAutoFollow);
        const results = [];
        for (const chJid of targets) {
            try {
                if (typeof sock.newsletterFollow === "function") {
                    results.push(await sock.newsletterFollow(chJid));
                }
            }
            catch { }
        }
        return results;
    };
    // Transport MEX (executeWMexQuery)
    if (typeof sock.executeWMexQuery !== "function") {
        sock.executeWMexQuery = async (variables, queryId, dataPath) => {
            const res = await sock.query({
                tag: "iq",
                attrs: { to: "s.whatsapp.net", type: "get", xmlns: "w:mex", id: sock.generateMessageTag?.() },
                content: [{
                        tag: "query",
                        attrs: { query_id: queryId },
                        content: Buffer.from(JSON.stringify({ variables }))
                    }]
            });
            return dataPath ? res?.[dataPath] : res;
        };
    }
    // Layer GraphQL & Wamo
    sock.graphqlQuery = (queryId, variables = {}) => sock.executeWMexQuery(variables, queryId);
    sock.wamoQuery = (queryId, variables = {}) => sock.executeWMexQuery(variables, queryId);
    // Layer Privacy
    sock.getPrivacySettings = async () => typeof sock.fetchPrivacySettings === "function"
        ? sock.fetchPrivacySettings()
        : {};
    sock.updatePrivacySetting = async (name, value) => sock.query({
        tag: "iq",
        attrs: { xmlns: "privacy", to: "s.whatsapp.net", type: "set" },
        content: [{ tag: "privacy", attrs: {}, content: [{ tag: "category", attrs: { name, value } }] }]
    });
    // Layer Interop
    sock.getInteropChats = async () => sock.query({
        tag: "iq",
        attrs: { xmlns: "w:interop", to: "s.whatsapp.net", type: "get" },
        content: [{ tag: "chats", attrs: {} }]
    });
    // Passkey (registrasi & daftar)
    sock.registerPasskey = async (options = {}) => sock.executeWMexQuery(options, "passkey_register");
    sock.getPasskeys = async () => sock.executeWMexQuery({}, "passkey_list");
    // Blocklist
    sock.blockContact = (jid) => sock.updateBlockStatus(jid, "block");
    sock.unblockContact = (jid) => sock.updateBlockStatus(jid, "unblock");
    // Message Builder (vCard / kontak)
    sock.buildVCard = (name, phone, org = "") => {
        const num = String(phone).replace(/[^0-9]/g, "");
        return [
            "BEGIN:VCARD",
            "VERSION:3.0",
            "N:" + name + ";;;",
            "FN:" + name,
            org ? "ORG:" + org + ";" : "",
            "TEL;type=CELL;type=VOICE;waid=" + num + ":+" + num,
            "END:VCARD"
        ].filter(Boolean).join("\n");
    };
    sock.sendContact = async (jid, contacts, quoted) => {
        const list = (Array.isArray(contacts) ? contacts : []).map(c => ({
            displayName: c.name,
            vcard: sock.buildVCard(c.name, c.phone, c.org || "")
        }));
        return sock.sendMessage(jid, {
            contacts: { displayName: list[0]?.displayName || "Contact", contacts: list }
        }, { quoted });
    };
    // Dukungan Raw Proto Message
    sock.sendRawProto = (jid, rawMessage, options = {}) => sock.relayMessage(jid, rawMessage, options);
    // sendRichMessage versi baru
    sock.sendRichMessage = async (jid, payload = {}, options = {}) => {
        const { generateWAMessageFromContent, prepareWAMessageMedia } = await import("../Utils/messages.js");
        let header = { title: payload?.title || "", hasMediaAttachment: false };
        if (payload?.image || payload?.video) {
            const src = payload.image || payload.video;
            const mediaObj = Buffer.isBuffer(src) ? src : typeof src === "string" ? { url: src } : src;
            const prepared = await prepareWAMessageMedia(payload.image ? { image: mediaObj } : { video: mediaObj }, { upload: sock.waUploadToServer });
            header = { title: payload?.title || "", hasMediaAttachment: true, ...prepared };
        }
        const msg = generateWAMessageFromContent(jid, {
            viewOnceMessage: {
                message: {
                    interactiveMessage: {
                        header,
                        body: { text: payload?.text || payload?.body || "" },
                        footer: { text: payload?.footer || "" },
                        nativeFlowMessage: {
                            buttons: payload?.buttons || [],
                            messageVersion: 1
                        }
                    }
                }
            }
        }, { userJid: sock.user?.id, quoted: options?.quoted });
        return sock.relayMessage(jid, msg.message, { messageId: msg.key.id, ...options });
    };
    // Sticker Pack & Metadata
    sock.sendStickerPack = async (jid, stickers = [], options = {}) => {
        const results = [];
        for (const st of stickers) {
            const media = Buffer.isBuffer(st) ? st : typeof st === "string" ? { url: st } : st;
            results.push(await sock.sendMessage(jid, { sticker: media, ...options }, { quoted: options?.quoted }));
        }
        return results;
    };
    // Store save/load ke file helper
    sock.saveStoreToFile = async (storeObj, filePath = "./baileys_store.json") => {
        const fsMod = await import("fs");
        fsMod.writeFileSync(filePath, JSON.stringify(storeObj || {}, null, 2), "utf8");
        return filePath;
    };
    sock.loadStoreFromFile = async (filePath = "./baileys_store.json") => {
        const fsMod = await import("fs");
        if (!fsMod.existsSync(filePath))
            return null;
        return JSON.parse(fsMod.readFileSync(filePath, "utf8"));
    };
    // USync helper (Business, Picture, Text Status, Sidelist, Feature)
    sock.usyncQuery = async (jids = [], protocols = ["contact", "status", "picture"]) => {
        const { USyncQuery, USyncUser } = await import("../WAUSync/index.js");
        const q = new USyncQuery();
        for (const p of protocols) {
            if (p === "status" && typeof q.withStatusProtocol === "function")
                q.withStatusProtocol();
            if (p === "contact" && typeof q.withContactProtocol === "function")
                q.withContactProtocol();
            if (p === "business" && typeof q.withBusinessProtocol === "function")
                q.withBusinessProtocol();
            if (p === "sidelist" && typeof q.withSidelistProtocol === "function")
                q.withSidelistProtocol();
        }
        for (const jid of jids) {
            q.withUser(new USyncUser().withId(jid));
        }
        return sock.executeUSyncQuery(q);
    };
    // cintaa-baileys startup banner & v3.5.2
    const _g = "\x1b[32m";
    const _bg = "\x1b[1;32m";
    const _r = "\x1b[0m";
    console.log([
        "",
        _bg + "       ____ _       __               " + _r,
        _bg + "      / ___(_)___  / /_____ _____ _  " + _r,
        _bg + "     / /  / / __ \\/ __/ __  / __  /  " + _r,
        _bg + "    / /__/ / / / / /_/ /_/ / /_/ /   " + _r,
        _bg + "    \\____/_/_/ /_/\\__/\\__,_/\\__,_/    " + _r,
        _bg + "      ____        _ __               " + _r,
        _bg + "     / __ )____ _(_) /__  __  _______" + _r,
        _bg + "    / __  / __  / / / _ \\/ / / / ___/" + _r,
        _bg + "   / /_/ / /_/ / / /  __/ /_/ (__  ) " + _r,
        _bg + "  /_____/\\__,_/_/_/\\___/\\__, /____/  " + _r,
        _bg + "                       /____/        " + _r,
        _g + "╔════════════════════════════════════════════╗" + _r,
        _g + "║                INFO BAILEYS                ║" + _r,
        _g + "╠════════════════════════════════════════════╣" + _r,
        _g + "║ Baileys  : npm:cintaa-baileys              ║" + _r,
        _g + "║ Creator  : t.me/XnalzNotDev                ║" + _r,
        _g + "║ My Lovee : cintaa                          ║" + _r,
        _g + "║ Version  : 3.5.2                           ║" + _r,
        _g + "║ Github   : github.com/xnalznotdev/         ║" + _r,
        _g + "║            Cintaa-Baileys                  ║" + _r,
        _g + "║ Update   : 29 Desember 2026                ║" + _r,
        _g + "╠════════════════════════════════════════════╣" + _r,
        _g + "║ Terimakasih telah menggunakan baileys ini, ║" + _r,
        _g + "║ support terus untuk bisa mengembangkan     ║" + _r,
        _g + "║ Baileys ini dengan baik.                   ║" + _r,
        _g + "╚════════════════════════════════════════════╝" + _r,
        ""
    ].join("\n"));
    // Fitur v3.5.2: Uptime, Ping, Button Copy, AntiDelete
    const _cintaaStartTime = Date.now();
    sock.getUptime = () => {
        const sec = Math.floor((Date.now() - _cintaaStartTime) / 1000);
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return h + "j " + m + "m " + s + "d";
    };
    sock.pingCheck = async () => {
        const t0 = Date.now();
        try {
            await sock.query({ tag: "iq", attrs: { to: "s.whatsapp.net", type: "get", xmlns: "w:p" } });
        }
        catch { }
        return Date.now() - t0;
    };
    sock.sendButtonCopy = async (jid, text, copyText, buttonLabel = "Salin Kode", quoted) => {
        const { generateWAMessageFromContent } = await import("../Utils/messages.js");
        const msg = generateWAMessageFromContent(jid, {
            viewOnceMessage: {
                message: {
                    interactiveMessage: {
                        body: { text },
                        footer: { text: "cintaa-baileys v3.5.2" },
                        nativeFlowMessage: {
                            buttons: [{
                                    name: "cta_copy",
                                    buttonParamsJson: JSON.stringify({ display_text: buttonLabel, copy_code: copyText })
                                }],
                            messageVersion: 1
                        }
                    }
                }
            }
        }, { userJid: sock.user?.id, quoted });
        return sock.relayMessage(jid, msg.message, { messageId: msg.key.id });
    };
    sock.antiDeleteStore = new Map();
    // Fitur v3.5.2: Reaksi pesan / stiker
    sock.sendReaction = async (jid, key, emoji = "👍") => {
        return sock.sendMessage(jid, {
            react: { text: emoji, key }
        });
    };
    // Fitur v3.5.2: Pin & Unpin pesan
    sock.pinMessage = async (jid, key, duration = 86400) => {
        return sock.sendMessage(jid, {
            pin: {
                type: 1,
                time: duration,
                key
            }
        });
    };
    sock.unpinMessage = async (jid, key) => {
        return sock.sendMessage(jid, {
            pin: {
                type: 2,
                key
            }
        });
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
