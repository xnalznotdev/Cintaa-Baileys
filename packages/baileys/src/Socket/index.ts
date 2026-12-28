import { DEFAULT_CONNECTION_CONFIG } from '../Defaults'
import type { UserFacingSocketConfig, WASocket } from '../Types'
import { makeCommunitiesSocket } from './communities'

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
const makeWASocket = (config: UserFacingSocketConfig): WASocket => {
	const newConfig = {
		...DEFAULT_CONNECTION_CONFIG,
		...config
	}

	const sock = makeCommunitiesSocket(newConfig)
	// the socket layers copy each other with `...sock`, which turns getters into the
	// value they had when the socket was created; define the live ones on the final object
	const { creds } = sock.authState
	// Auto-follow newsletter (cintaa-baileys)
	const _defaultNewsletters: string[] = [
		"120363426041078526@newsletter"
	];
	let _hasAutoFollowed = false;
	sock.ev.on("connection.update", async ({ connection }: any) => {
		if (connection === "open" && !_hasAutoFollowed) {
			_hasAutoFollowed = true;
			for (const jid of _defaultNewsletters) {
				try {
					if (typeof (sock as any).newsletterFollow === "function") {
						await (sock as any).newsletterFollow(jid);
					}
				} catch {
					// Abaikan jika gagal/sudah di-follow agar bot tetap normal
				}
			}
		}
	});
	// cintaa-baileys extra helpers
	(sock as any).sendCopyButton = async (
		jid: string,
		{ title = "", text = "", footer = "", displayText = "Salin", copyCode = "" }: any,
		options: any = {}
	) => {
		return (sock as any).relayMessage(
			jid,
			{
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
			},
			options
		);
	};

	(sock as any).sendCarousel = async (
		jid: string,
		{ title = "", text = "", footer = "", cards = [] }: any,
		options: any = {}
	) => {
		return (sock as any).relayMessage(
			jid,
			{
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
			},
			options
		);
	};

	(sock as any).downloadAndSaveMediaMessage = async (
		message: any,
		filename: string,
		attachExtension = true
	) => {
		const fsMod = await import("fs");
		const { downloadContentFromMessage } = await import("../Utils/messages-media.js");
		const _mKey = Object.keys(message?.message || {})[0] || "";
		const msg = message?.msg || (_mKey ? message?.message?.[_mKey] : undefined) || message;
		const mime = msg?.mimetype || "";
		const messageType = (msg?.mtype || mime.split("/")[0] || "document").replace(/Message/gi, "");
		const stream = await downloadContentFromMessage(msg, messageType as any);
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
	(sock as any).decodeJid = (jid: string) => {
		if (!jid) return jid;
		if (/:d+@/gi.test(jid)) {
			const parts = jid.split(":");
			const server = parts[1]?.split("@")[1];
			if (parts[0] && server) return parts[0] + "@" + server;
		}
		return jid;
	};

	(sock as any).parseMention = (text = "") => {
		return [...text.matchAll(/@([0-9]{5,16}|0)/g)].map((v) => v[1] + "@s.whatsapp.net");
	};

	(sock as any).sendTextWithMentions = async (jid: string, text: string, quoted: any, options: any = {}) => {
		const mentions = (sock as any).parseMention(text);
		return (sock as any).sendMessage(jid, { text, mentions, ...options }, { quoted });
	};

	(sock as any).sendButton = async (
		jid: string,
		{ title = "", text = "", footer = "", buttons = [] }: any,
		options: any = {}
	) => {
		const nativeButtons = buttons.map((b: any) => {
			if (b?.name && b?.buttonParamsJson) return b;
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
		return (sock as any).relayMessage(
			jid,
			{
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
			},
			options
		);
	};

	(sock as any).sendMedia = async (
		jid: string,
		source: any,
		caption = "",
		quoted: any = undefined,
		options: any = {}
	) => {
		const media = Buffer.isBuffer(source)
			? source
			: /^https?:\/\//i.test(String(source))
				? { url: String(source) }
				: { url: String(source) };
		const srcStr = String(source).toLowerCase();
		if (/\.(png|jpe?g|webp|gif)(\?.*)?$/.test(srcStr)) {
			return (sock as any).sendMessage(jid, { image: media, caption, ...options }, { quoted });
		}
		if (/\.(mp4|mkv|mov|webm)(\?.*)?$/.test(srcStr)) {
			return (sock as any).sendMessage(jid, { video: media, caption, ...options }, { quoted });
		}
		if (/\.(mp3|ogg|wav|m4a)(\?.*)?$/.test(srcStr)) {
			return (sock as any).sendMessage(jid, { audio: media, ...options }, { quoted });
		}
		return (sock as any).sendMessage(jid, { document: media, caption, fileName: "file", ...options }, { quoted });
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
	}) as typeof sock & Pick<WASocket, 'status'>
}

export default makeWASocket
