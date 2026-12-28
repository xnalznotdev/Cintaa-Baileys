import { proto } from 'protococktail';
import type { WAMessageContent, WAMessageKey } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
export type ReportingField = {
    f: number;
    m?: boolean;
    s?: ReportingField[];
};
/** Whether a message gets a `messageSecret` of its own when it is built */
export declare const needsMessageSecret: (message: proto.IMessage) => boolean;
export declare const shouldIncludeReportingToken: (message: proto.IMessage) => boolean;
/** reporting token content of an encoded `Message`, or null when it has none (version 2 fields) */
export declare const getReportingTokenContent: (messageBytes: Uint8Array) => Buffer<ArrayBufferLike> | null;
/** HKDF(messageSecret, stanzaId + senderJid + remoteJid + "Report Token"), WAWebReportingTokenUtils.genReportingTokenKeyFromMessageSecret */
export declare const getReportingTokenKey: (messageSecret: Uint8Array, stanzaId: string, senderJid: string, remoteJid: string) => Uint8Array<ArrayBufferLike>;
export declare const getMessageReportingToken: (msgProtobuf: Uint8Array, message: WAMessageContent, key: WAMessageKey) => Promise<BinaryNode | null>;
