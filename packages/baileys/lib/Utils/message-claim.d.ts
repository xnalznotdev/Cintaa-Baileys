import type { CacheStore, WAMessage } from '../Types/index.js';
import type { ILogger } from './logger.js';
/** result of {@link claimInboundMessage}, `key` is set only when this call marked the message */
export type InboundClaim = {
    /** true when an earlier stanza already claimed the message */
    duplicate: boolean;
    /** cache key to release when the work on the message fails */
    key?: string;
};
/** claim the (msgId, chat, sender) of a message, a CIPHERTEXT stub stays unclaimed so its resent copy goes through */
export declare const claimInboundMessage: (message: WAMessage, processedMessageCache: CacheStore | undefined, meId: string | undefined, logger?: ILogger) => Promise<InboundClaim>;
