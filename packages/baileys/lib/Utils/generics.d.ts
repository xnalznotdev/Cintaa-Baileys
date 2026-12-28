import type Long from 'long';
import { proto } from 'protococktail';
import type { AssignmentEventMap, BaileysEventEmitter, BaileysEventMap, ConnectionState, CoreEventMap, HttpRequestOptions, WACallUpdateType, WAMessageKey, WAVersion } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
/**
 * Saves binary data in JSON and reads it back. Pass `replacer` to `JSON.stringify()` and `reviver` to
 * `JSON.parse()` when you store credentials or keys as JSON.
 */
export declare const BufferJSON: {
    replacer: (k: any, value: any) => any;
    reviver: (_: any, value: any) => any;
};
/**
 * Tells who sent a message.
 *
 * @param key - the message's key
 * @param meId - what to return for your own messages
 * @returns the sender's JID, or an empty string if there is no key
 */
export declare const getKeyAuthor: (key: WAMessageKey | undefined | null, meId?: string) => string;
/**
 * Tells whether a string is missing or empty.
 *
 * @param value - the string
 * @returns whether it is `null`, `undefined` or `''`
 */
export declare const isStringNullOrEmpty: (value: string | null | undefined) => value is null | undefined | "";
/**
 * Adds 1 to 16 random bytes to a message, as WhatsApp does before encrypting it.
 *
 * @param msg - the encoded message
 * @returns the message with padding
 */
export declare const writeRandomPadMax16: (msg: Uint8Array) => Buffer<ArrayBuffer>;
/**
 * Removes the padding of a decrypted message.
 *
 * @param e - the message with padding
 * @returns the message without it
 * @throws `Error` if the message is empty or the padding is longer than the message
 */
export declare const unpadRandomMax16: (e: Uint8Array | Buffer) => Uint8Array<ArrayBuffer>;
/**
 * Makes the hash of a group's devices, which WhatsApp uses to notice that a sender's list is out of date.
 *
 * @param participants - the devices' JIDs
 * @returns the hash, starting with `2:`
 */
export declare const generateParticipantHashV2: (participants: string[]) => string;
/**
 * Encodes a message and adds padding, ready to encrypt.
 *
 * @param message - the message
 * @returns the bytes
 */
export declare const encodeWAMessage: (message: proto.IMessage) => Buffer<ArrayBuffer>;
/**
 * Makes a random Signal registration ID.
 *
 * @returns the ID
 */
export declare const generateRegistrationId: () => number;
/**
 * Writes a number as bytes, highest first.
 *
 * @param e - the number
 * @param t - how many bytes to use
 * @returns the bytes
 */
export declare const encodeBigEndian: (e: number, t?: number) => Uint8Array<ArrayBuffer>;
/**
 * Turns a number from a protobuf, which may be a `Long`, into a plain number.
 *
 * @param t - the number
 * @returns the plain number, or `0` if it is missing
 */
export declare const toNumber: (t: Long | number | null | undefined) => number;
/**
 * Gives a date in Unix seconds.
 *
 * @param date - the date; now by default
 * @returns the seconds since 1970
 */
export declare const unixTimestampSeconds: (date?: Date) => number;
/** A timer made by {@link debouncedTimeout}. */
export type DebouncedTimeout = ReturnType<typeof debouncedTimeout>;
/**
 * Makes a timer that starts over each time you call `start()`.
 *
 * @param intervalMs - how long to wait, in milliseconds
 * @param task - what to run
 * @returns the timer
 */
export declare const debouncedTimeout: (intervalMs?: number, task?: () => void) => {
    /** Starts the timer, or starts it over. Can change the wait and the task. */
    start: (newIntervalMs?: number, newTask?: () => void) => void;
    /** Stops the timer. */
    cancel: () => void;
    /** Changes what to run. */
    setTask: (newTask: () => void) => () => void;
    /** Changes how long to wait the next time it starts. */
    setInterval: (newInterval: number) => number;
};
/**
 * Waits.
 *
 * @param ms - how long, in milliseconds
 */
export declare const delay: (ms: number) => Promise<void>;
/**
 * Waits, and can be stopped early.
 *
 * @param ms - how long, in milliseconds
 * @returns the promise in `delay`, and `cancel()`, which rejects it
 */
export declare const delayCancellable: (ms: number) => {
    delay: Promise<void>;
    cancel: () => void;
};
/**
 * Makes a promise that is rejected if it takes too long.
 *
 * @param ms - how long it may take, in milliseconds; no limit when missing
 * @param promise - the work, like the function you pass to `new Promise()`
 * @returns the result
 * @throws `Boom` 408 when it takes too long
 */
export declare function promiseTimeout<T>(ms: number | undefined, promise: (resolve: (v: T) => void, reject: (error: any) => void) => void): Promise<T>;
/**
 * Makes an ID for a message, the way WhatsApp Web does.
 *
 * @param userId - your own JID, which makes the ID more unique
 * @returns the ID, starting with `3EB0`
 */
export declare const generateMessageIDV2: (userId?: string) => string;
/**
 * Makes a random ID for a message. Prefer {@link generateMessageIDV2}.
 *
 * @returns the ID, starting with `3EB0`
 */
export declare const generateMessageID: () => string;
type WaitForUpdate<U> = (check: (update: U) => Promise<boolean | undefined>, timeoutMs?: number) => Promise<void>;
/**
 * Makes a function that waits until an event passes a check.
 *
 * @param ev - the event emitter, such as `sock.ev`
 * @param event - the event's name
 * @returns the function. Give it the check and, if you like, a time limit in milliseconds. It rejects when the
 * connection closes
 */
export declare function bindWaitForEvent<T extends keyof CoreEventMap>(ev: Pick<BaileysEventEmitter<CoreEventMap>, 'on' | 'off'>, event: T): WaitForUpdate<CoreEventMap[T]>;
export declare function bindWaitForEvent<T extends keyof (CoreEventMap & AssignmentEventMap)>(ev: Pick<BaileysEventEmitter<CoreEventMap & AssignmentEventMap>, 'on' | 'off'>, event: T): WaitForUpdate<(CoreEventMap & AssignmentEventMap)[T]>;
export declare function bindWaitForEvent<T extends keyof BaileysEventMap>(ev: BaileysEventEmitter, event: T): WaitForUpdate<BaileysEventMap[T]>;
/**
 * Makes a function that waits until `connection.update` passes a check.
 *
 * @param ev - the event emitter, such as `sock.ev`
 * @returns the function. Give it the check and, if you like, a time limit in milliseconds
 */
export declare const bindWaitForConnectionUpdate: (ev: Pick<BaileysEventEmitter<CoreEventMap>, "on" | "off">) => WaitForUpdate<Partial<ConnectionState>>;
/**
 * Reads the WhatsApp Web version from the newest Baileys code on GitHub. You rarely need it: each release already
 * has a version that works.
 *
 * @param options - options for the request
 * @returns the version. If the request fails, the one of this release with `isLatest: false` and the `error`
 */
export declare const fetchLatestBaileysVersion: (options?: HttpRequestOptions) => Promise<{
    version: WAVersion;
    isLatest: boolean;
    error?: undefined;
} | {
    version: WAVersion;
    isLatest: boolean;
    error: unknown;
}>;
/**
 * Reads the newest version from WhatsApp Web itself. It may be too new for this release of Baileys.
 *
 * @param options - options for the request
 * @returns the version. If the request fails, the one of this release with `isLatest: false` and the `error`
 */
export declare const fetchLatestWaWebVersion: (options?: HttpRequestOptions) => Promise<{
    version: WAVersion;
    isLatest: boolean;
    error?: undefined;
} | {
    version: WAVersion;
    isLatest: boolean;
    error: unknown;
}>;
/**
 * Makes the start of the stanza IDs of one connection.
 *
 * @returns the prefix
 */
export declare const generateMdTagPrefix: () => string;
/**
 * Turns the type of a receipt into the status it gives a message.
 *
 * @param type - the receipt's type; `undefined` for a delivery receipt
 * @returns the status, or `undefined` for a type that doesn't change it
 */
export declare const getStatusFromReceiptType: (type: string | undefined) => proto.WebMessageInfo.Status | undefined;
/**
 * Maps a `<stream:error>` node to a Baileys `DisconnectReason`, following WhatsApp Web
 * (`WAWebHandleStreamError`). The checks run in this order:
 * 1. a `<conflict>` child, wherever it is among the children and whatever the `code` attribute says: `type="replaced"` is 440
 *    (`connectionReplaced`), another client took over. Any other type is 401 (`loggedOut`), since WA Web
 *    treats every other type as `device_removed`, clears its credentials and logs out.
 * 2. the `code` attribute: 516 is 401 (`loggedOut`), as WA Web logs out on it. Any other code is passed
 *    through (for example 500, 503, 515).
 * 3. no `code` and any other child (`<ack>`, `<xml-not-well-formed>`, unknown or none): 408 (`connectionLost`).
 *    WA Web only closes the socket and reconnects; the credentials are fine.
 *
 * @param node - the `<stream:error>` node
 * @returns the `reason` and the `statusCode`
 */
export declare const getErrorCodeFromStreamError: (node: BinaryNode) => {
    reason: string;
    statusCode: number;
};
/**
 * Turns the node inside a `<call>` stanza into what happened to the call.
 *
 * @param node - the node
 * @returns what happened
 */
export declare const getCallStatusFromNode: ({ tag, attrs }: BinaryNode) => WACallUpdateType;
/**
 * Turns an error of the WebSocket into a status code.
 *
 * @param error - the error
 * @returns the HTTP code in the error, 408 for network problems, or 500 for anything else
 */
export declare const getCodeFromWSError: (error: Error) => number;
/**
 * Tells whether the phone runs WhatsApp Business.
 *
 * @param platform - `platform` of the credentials
 * @returns whether it is WhatsApp Business on iPhone or Android
 */
export declare const isWABusinessPlatform: (platform: string) => platform is "smba" | "smbi";
/**
 * Removes the keys of an object that are `undefined`. Changes the object itself.
 *
 * @param obj - the object
 * @returns the same object
 */
export declare function trimUndefined(obj: {
    [_: string]: any;
}): {
    [_: string]: any;
};
/**
 * Writes bytes with the letters and digits of a pairing code.
 *
 * @param buffer - the bytes
 * @returns the text
 */
export declare function bytesToCrockford(buffer: Buffer): string;
/**
 * Encodes a channel post. Channels aren't encrypted, so it gets no padding.
 *
 * @param message - the post
 * @returns the bytes
 */
export declare function encodeNewsletterMessage(message: proto.IMessage): Uint8Array;
/**
 * Schedule an async function on the microtask queue.
 *
 * Catches synchronous throws and promise rejections from the function.
 * When the logger supplies an `error` method, reports failures there with
 * the supplied context.
 *
 * @param work the async work to run detached
 * @param logger child logger to use for error reporting
 * @param context structured context attached to the log entry (operation
 *                name, ids, etc.) so operators can correlate the failure
 *                with the call site
 */
export declare function runDetached(work: () => Promise<unknown>, logger: {
    warn?: (obj: unknown, msg?: string) => void;
    error?: (obj: unknown, msg?: string) => void;
}, context?: Record<string, unknown>): void;
export {};
