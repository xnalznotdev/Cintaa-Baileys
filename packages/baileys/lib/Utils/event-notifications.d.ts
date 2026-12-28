import type { SharableEventNotification } from '../Types/index.js';
/**
 * Parses a sharable event MEX notification payload into a typed `SharableEventNotification`,
 * matching `WAWebSharableEventNotificationHandler` and `WAWebSharableEventNotificationRows`.
 * Returns `undefined` when the operation is unknown or required fields are missing.
 *
 * @param opName - the operation in the notification
 * @param data - its data
 * @returns the notification, or `undefined`
 */
export declare const parseSharableEventNotification: (opName: string, data: Record<string, unknown>) => SharableEventNotification | undefined;
