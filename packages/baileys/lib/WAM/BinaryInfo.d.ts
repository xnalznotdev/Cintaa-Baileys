import type { EventInputType } from './constants.js';
/** Usage statistics to send to WhatsApp, as WhatsApp Web does. Encode them with {@link encodeWAM}. */
export declare class BinaryInfo {
    /** The version of the format. */
    protocolVersion: number;
    /** The number of this batch. Count up by one each time. At most 65535. */
    sequence: number;
    /** What happened. */
    events: EventInputType[];
    /** Used while encoding. */
    buffer: Buffer[];
    constructor(options?: Partial<BinaryInfo>);
}
