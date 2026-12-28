import type { NewChatMessageCapInfo, NewChatQuota } from '../Types/index.js';
/**
 * Tells how much of a limit for new chats is left, in the unit of the limit you pass.
 * WhatsApp sends `-1` with the status `NONE` for an account without a limit.
 *
 * @param info - what `fetchNewChatMessageCap` returned, or the `message-capping.update` event
 * @param now - the time to check the cycle against. Now by default
 * @returns the state of the limit, and what is left of it
 */
export declare const getNewChatQuota: (info: NewChatMessageCapInfo, now?: Date) => NewChatQuota;
