/** Usage statistics to send to WhatsApp, as WhatsApp Web does. Encode them with {@link encodeWAM}. */
export class BinaryInfo {
    constructor(options = {}) {
        /** The version of the format. */
        this.protocolVersion = 5;
        /** The number of this batch. Count up by one each time. At most 65535. */
        this.sequence = 0;
        /** What happened. */
        this.events = [];
        /** Used while encoding. */
        this.buffer = [];
        Object.assign(this, options);
    }
}
