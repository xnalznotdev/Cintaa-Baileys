import type { BaileysEventEmitter, BaileysEventMap } from '../Types/index.js';
import type { ILogger } from './logger.js';
/**
 * A map that contains a list of all events that have been triggered
 *
 * Note, this can contain different type of events
 * this can make processing events extremely efficient -- since everything
 * can be done in a single transaction
 */
type BaileysEventData = Partial<BaileysEventMap>;
type BaileysBufferableEventEmitter = BaileysEventEmitter & {
    /** Calls your handler with all events that happened together, in one object. */
    process(handler: (events: BaileysEventData) => void | Promise<void>): () => void;
    /** Holds events back until `flush()` is called. */
    buffer(): void;
    /** Wraps a function so its events are sent together when it is done. */
    createBufferedFunction<A extends any[], T>(work: (...args: A) => Promise<T>): (...args: A) => Promise<T>;
    /**
     * Sends the events that were held back.
     *
     * @returns `true` if the buffer was on, even when it held no events
     */
    flush(): boolean;
    /** Whether events are being held back. */
    isBuffering(): boolean;
    /** Drops the events that are waiting and frees the memory. */
    destroy(): void;
};
/**
 * Makes an event emitter that can hold back events and merge them, so your app gets fewer, larger ones.
 *
 * @param logger - gets debug messages
 * @returns the event emitter
 */
export declare const makeEventBuffer: (logger: ILogger) => BaileysBufferableEventEmitter;
export {};
