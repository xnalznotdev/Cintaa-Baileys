import { proto } from 'protococktail';
import type { WAMessage } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
/** the most messages WhatsApp takes in one report (WASmaxSpamIndividualReportRPC) */
export declare const MAX_REPORTED_MESSAGES = 210;
export type ChatReport = {
    jid: string;
    messages: WAMessage[];
    /** the name of the group, which a report of a group carries */
    subject?: string;
    getMessageType: (message: proto.IMessage) => string;
    getMediaType: (message: proto.IMessage) => string | undefined;
};
/** checks what can be reported: a person or a group */
export declare const readReportedJid: (jid: string) => string;
/** builds the report WA Web sends from the info of a contact or group (WAWebReportSpamJob) */
export declare const buildChatReport: (report: ChatReport) => BinaryNode;
