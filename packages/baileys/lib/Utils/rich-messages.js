import { generateWAMessageFromContent } from './messages.js';
import { proto } from '../../WAProto/index.js';
const normalizeButtons = (buttons = []) => {
    return buttons.map(btn => {
        if (btn.buttonParamsJson) {
            return {
                name: btn.name,
                buttonParamsJson: btn.buttonParamsJson
            };
        }
        if (btn.name === 'quick_reply' || (!btn.url && !btn.copyCode && !btn.sections)) {
            return {
                name: 'quick_reply',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText || btn.id || 'OK',
                    id: btn.id || btn.displayText || 'ok'
                })
            };
        }
        if (btn.name === 'cta_url' || btn.url) {
            return {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText || 'Buka Link',
                    url: btn.url,
                    merchant_url: btn.url
                })
            };
        }
        if (btn.name === 'cta_copy' || btn.copyCode) {
            return {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText || 'Salin',
                    copy_code: btn.copyCode || ''
                })
            };
        }
        return {
            name: 'single_select',
            buttonParamsJson: JSON.stringify({
                title: btn.displayText || 'Pilih Menu',
                sections: btn.sections || []
            })
        };
    });
};
export const buildRichMessagePayload = (opts = {}) => {
    const header = proto.Message.InteractiveMessage.Header.create({
        title: opts.title || '',
        subtitle: opts.subtitle || '',
        hasMediaAttachment: false
    });
    const body = proto.Message.InteractiveMessage.Body.create({
        text: opts.text || opts.body || ''
    });
    const footer = proto.Message.InteractiveMessage.Footer.create({
        text: opts.footer || ''
    });
    const nativeFlowMessage = proto.Message.InteractiveMessage.NativeFlowMessage.create({
        buttons: normalizeButtons(opts.buttons || [])
    });
    const interactiveMessage = proto.Message.InteractiveMessage.create({
        header,
        body,
        footer,
        nativeFlowMessage,
        contextInfo: opts.contextInfo || undefined
    });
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
    };
};
export const sendRichHelper = async (sock, jid, content, options = {}) => {
    const opts = typeof content === 'string' ? { text: content } : { ...content };
    const payload = buildRichMessagePayload(opts);
    const msg = generateWAMessageFromContent(jid, payload, {
        userJid: sock.user?.id,
        quoted: opts.quoted || options.quoted
    });
    const relayOpts = { messageId: msg.key.id };
    if (opts.noSelfSync || options.noSelfSync) {
        relayOpts.additionalNodes = [];
    }
    await sock.relayMessage(jid, msg.message, relayOpts);
    return msg;
};
