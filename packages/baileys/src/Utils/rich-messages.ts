import { generateWAMessageFromContent } from './messages'
import { proto } from '../../WAProto/index.js'

export type RichButton = {
	name: string
	buttonParamsJson?: string
	displayText?: string
	id?: string
	url?: string
	copyCode?: string
	sections?: any[]
}

export type RichMessageOptions = {
	title?: string
	subtitle?: string
	text?: string
	body?: string
	footer?: string
	buttons?: RichButton[]
	aiMode?: boolean
	contextInfo?: any
	quoted?: any
	noSelfSync?: boolean
}

const normalizeButtons = (buttons: RichButton[] = []) => {
	return buttons.map(btn => {
		if (btn.buttonParamsJson) {
			return {
				name: btn.name,
				buttonParamsJson: btn.buttonParamsJson
			}
		}

		if (btn.name === 'quick_reply' || (!btn.url && !btn.copyCode && !btn.sections)) {
			return {
				name: 'quick_reply',
				buttonParamsJson: JSON.stringify({
					display_text: btn.displayText || btn.id || 'OK',
					id: btn.id || btn.displayText || 'ok'
				})
			}
		}

		if (btn.name === 'cta_url' || btn.url) {
			return {
				name: 'cta_url',
				buttonParamsJson: JSON.stringify({
					display_text: btn.displayText || 'Buka Link',
					url: btn.url,
					merchant_url: btn.url
				})
			}
		}

		if (btn.name === 'cta_copy' || btn.copyCode) {
			return {
				name: 'cta_copy',
				buttonParamsJson: JSON.stringify({
					display_text: btn.displayText || 'Salin',
					copy_code: btn.copyCode || ''
				})
			}
		}

		return {
			name: 'single_select',
			buttonParamsJson: JSON.stringify({
				title: btn.displayText || 'Pilih Menu',
				sections: btn.sections || []
			})
		}
	})
}

export const buildRichMessagePayload = (opts: RichMessageOptions = {}) => {
	const header = proto.Message.InteractiveMessage.Header.create({
		title: opts.title || '',
		subtitle: opts.subtitle || '',
		hasMediaAttachment: false
	})

	const body = proto.Message.InteractiveMessage.Body.create({
		text: opts.text || opts.body || ''
	})

	const footer = proto.Message.InteractiveMessage.Footer.create({
		text: opts.footer || ''
	})

	const nativeFlowMessage = proto.Message.InteractiveMessage.NativeFlowMessage.create({
		buttons: normalizeButtons(opts.buttons || [])
	})

	const interactiveMessage = proto.Message.InteractiveMessage.create({
		header,
		body,
		footer,
		nativeFlowMessage,
		contextInfo: opts.contextInfo || undefined
	})

	return {
		viewOnceMessage: {
			message: {
				messageContextInfo: {
					deviceListMetadata: {},
					deviceListMetadataVersion: 2
				},
				interactiveMessage
			}
		}
	}
}

export const sendRichHelper = async (
	sock: any,
	jid: string,
	content: RichMessageOptions | string,
	options: any = {}
) => {
	const opts: RichMessageOptions =
		typeof content === 'string' ? { text: content } : { ...content }

	const payload = buildRichMessagePayload(opts)
	const msg = generateWAMessageFromContent(jid, payload as any, {
		userJid: sock.user?.id,
		quoted: opts.quoted || options.quoted
	})

	const relayOpts: any = { messageId: msg.key.id }
	if (opts.noSelfSync || options.noSelfSync) {
		relayOpts.additionalNodes = []
	}

	await sock.relayMessage(jid, msg.message, relayOpts)
	return msg
}
