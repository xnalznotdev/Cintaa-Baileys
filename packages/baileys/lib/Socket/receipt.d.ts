import { proto } from '../../WAProto/index.js';
import type { MessageUserReceiptUpdate } from '../Types';
import { type BinaryNode } from '../WABinary';
export declare function receiptTimestampField(status: proto.WebMessageInfo.Status | undefined): "receiptTimestamp" | "readTimestamp" | "playedTimestamp" | undefined;
/** The envelope id acknowledges the batch. Only the participants node identifies the message. */
export declare function aggregateReceipts(remoteJid: string, participants: BinaryNode, outerType?: string): {
    updates: MessageUserReceiptUpdate[];
    usernames: {
        id: string;
        username: string;
    }[];
};
