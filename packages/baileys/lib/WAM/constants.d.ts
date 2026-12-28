/** Every event WhatsApp Web can report. */
export declare const WEB_EVENTS: Event[];
/** Every value WhatsApp Web can add to all events. */
export declare const WEB_GLOBALS: Global[];
/** It is the last value of the event. */
/** A value of an event follows. */
/** An event follows. */
/** A value for all events follows. */
/** The ID takes two bytes. */
export declare const FLAG_BYTE = 8;
/** A value for all events follows. */
export declare const FLAG_GLOBAL = 0;
/** An event follows. */
export declare const FLAG_EVENT = 1;
/** A value of an event follows. */
export declare const FLAG_FIELD = 2;
/** It is the last value of the event. */
export declare const FLAG_EXTENDED = 4;
/** An event WhatsApp Web can report. */
export type Event = {
    /** Its name. */
    name: string;
    /** Its number. */
    id: number;
    /** Its values: each has a number and a type. */
    props: {
        [key: string]: [number, string | {
            [key: string]: number;
        }];
    };
    /** How many events each report stands for, because WhatsApp Web reports only some of them. */
    weight: number;
    /** How it is sent, for example `'regular'`. */
    wamChannel: string;
    /** The ID that replaces yours in private statistics. */
    privateStatsIdInt?: number;
};
/** A value for all events. */
export type Global = {
    /** Its name. */
    name: string;
    /** Its number. */
    id: number;
    /** Its type, or its possible values. */
    type: string | {
        [key: string]: number;
    };
    /** How it is checked. */
    validator?: string;
    /** Which kinds of statistics it is for. */
    channels: string[];
};
type EventByName<T extends Event['name']> = Extract<Event, {
    name: T;
}>;
/** An event to report: its values, and the values for all events. */
export type EventInputType = {
    [key in Event['name']]: {
        props: {
            [k in keyof EventByName<key>['props']]: Value;
        };
        globals: {
            [x: string]: Value;
        };
    };
} & {};
/** A value in the statistics. */
export type Value = number | null | string;
export {};
