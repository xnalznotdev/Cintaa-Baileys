import { proto } from '../../WAProto/index.js';
export type RichButton = {
    name: string;
    buttonParamsJson?: string;
    displayText?: string;
    id?: string;
    url?: string;
    copyCode?: string;
    sections?: any[];
};
export type RichMessageOptions = {
    title?: string;
    subtitle?: string;
    text?: string;
    body?: string;
    footer?: string;
    buttons?: RichButton[];
    aiMode?: boolean;
    contextInfo?: any;
    quoted?: any;
    noSelfSync?: boolean;
};
export declare const buildRichMessagePayload: (opts?: RichMessageOptions) => {
    viewOnceMessage: {
        message: {
            messageContextInfo: {
                deviceListMetadata: {};
                deviceListMetadataVersion: number;
            };
            interactiveMessage: proto.Message.InteractiveMessage;
        };
    };
};
export declare const sendRichHelper: (sock: any, jid: string, content: RichMessageOptions | string, options?: any) => Promise<import("../index.js").WAMessage>;
