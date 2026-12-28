import type { BinaryNode } from '../WABinary/index.js';
/**
 * Builds the stanza that tells WhatsApp you got a stanza, like WhatsApp Web (`WAWebHandleMsgSendAck`).
 *
 * @param node - the stanza you got
 * @param errorCode - why you couldn't use it, if so
 * @param meId - your own JID, needed for messages
 * @returns the stanza
 */
export declare function buildAckStanza(node: BinaryNode, errorCode?: number, meId?: string): BinaryNode;
