import type { BaileysEventMap, Chat, CoreEventSink } from '../Types/index.js';
type LabelUpdate = BaileysEventMap['group.member-tag.update'];
/** Remember an edit if it is current. History cannot replace a live edit in the same second. */
export declare const rememberMemberLabel: (ev: CoreEventSink, update: LabelUpdate, history?: boolean) => boolean;
/** Publish a live or recovered member label, including clears. */
export declare const publishMemberLabel: (ev: CoreEventSink, update: LabelUpdate, history?: boolean) => void;
/** Restore labels embedded in conversation participants, without replaying messages. */
export declare const publishHistoryMemberLabels: (ev: CoreEventSink, chats: Chat[]) => void;
export {};
