import { proto } from 'protococktail';
import type { Chat, Contact, LIDMapping, WAMessage } from '../Types/index.js';
import type { ILogger } from './logger.js';
/** Largest part of the history that is unpacked, so a small file cannot fill the memory. Real parts are far smaller. */
export declare const HISTORY_MAX_INFLATED_BYTES: number;
/**
 * Downloads a part of the chat history.
 *
 * @param msg - the notification from the phone
 * @param options - options for the download
 * @param host - the server to download from, `sock.getMediaHost()`
 * @param maxInflatedBytes - the most bytes to unpack, {@link HISTORY_MAX_INFLATED_BYTES} by default
 * @returns the history, decrypted and decoded
 * @throws `Boom` 413 if the part unpacks beyond the limit
 */
export declare const downloadHistory: (msg: proto.Message.IHistorySyncNotification, options: RequestInit, host?: string, maxInflatedBytes?: number) => Promise<proto.HistorySync>;
/**
 * Sorts a part of the chat history into chats, contacts and messages.
 *
 * @param item - the history
 * @param logger - gets the progress
 * @returns what `messaging-history.set` emits
 */
export declare const processHistoryMessage: (item: proto.IHistorySync, logger?: ILogger) => {
    lidPnMappings: LIDMapping[];
    pastParticipants: proto.IPastParticipants[] | null | undefined;
    syncType: proto.HistorySync.HistorySyncType | null | undefined;
    progress: number | null | undefined;
    statuses?: WAMessage[] | undefined;
    chats: Chat[];
    contacts: Contact[];
    messages: WAMessage[];
};
/**
 * Downloads a part of the chat history, unless the notification already has it, and sorts it into chats, contacts
 * and messages.
 *
 * @param msg - the notification from the phone
 * @param options - options for the download
 * @param logger - gets the progress
 * @param host - the server to download from, `sock.getMediaHost()`
 * @param maxInflatedBytes - the most bytes to unpack, {@link HISTORY_MAX_INFLATED_BYTES} by default
 * @returns what `messaging-history.set` emits
 * @throws `Boom` 413 if the part unpacks beyond the limit
 */
export declare const downloadAndProcessHistorySyncNotification: (msg: proto.Message.IHistorySyncNotification, options: RequestInit, logger?: ILogger, host?: string, maxInflatedBytes?: number) => Promise<{
    lidPnMappings: LIDMapping[];
    pastParticipants: proto.IPastParticipants[] | null | undefined;
    syncType: proto.HistorySync.HistorySyncType | null | undefined;
    progress: number | null | undefined;
    statuses?: WAMessage[] | undefined;
    chats: Chat[];
    contacts: Contact[];
    messages: WAMessage[];
}>;
/**
 * Finds the notification of chat history in a message.
 *
 * @param message - the content
 * @returns the notification, or `undefined` if there is none
 */
export declare const getHistoryMsg: (message: proto.IMessage) => proto.Message.IHistorySyncNotification;
