import type { LIDMapping } from '../Types/index.js';
import type { PrivacyExceptions, PrivacyExceptionUser, WAPrivacyExceptionCategory } from '../Types/Chat.js';
import { type BinaryNode } from '../WABinary/index.js';
/** the code of an error WhatsApp answered with; a timeout or a closed connection has none */
export declare const refusalCode: (err: unknown) => number | undefined;
/** asks for the list of one category (WASmaxPrivacyGetContactBlacklistRPC) */
export declare const buildPrivacyExceptionsQuery: (category: WAPrivacyExceptionCategory, addressingMode: PrivacyExceptions["addressingMode"]) => BinaryNode;
/** reads the list, and the LID and phone number pairs it names */
export declare const parsePrivacyExceptions: (reply: BinaryNode, category: WAPrivacyExceptionCategory) => {
    exceptions: PrivacyExceptions;
    pairs: LIDMapping[];
};
/** checks the people of a change, and that nobody is both added and removed */
export declare const readPrivacyExceptionChanges: (add: string[], remove: string[]) => {
    added: Set<string>;
    removed: Set<string>;
    lids: string[];
    pns: string[];
};
/** a person to add or remove, with both addresses when they are known */
export type PrivacyExceptionChange = PrivacyExceptionUser & {
    action: 'add' | 'remove';
};
/**
 * Builds the change. WA Web names people by LID with their phone number, and falls back to the older form
 * without an addressing mode when one of the two is unknown for anyone (WAWebSetPrivacyJob).
 */
export declare const buildPrivacyExceptionsUpdate: ({ category, dhash }: Pick<PrivacyExceptions, "category" | "dhash">, changes: PrivacyExceptionChange[]) => BinaryNode;
/** the list after a change WhatsApp accepted */
export declare const applyPrivacyExceptionChanges: (current: PrivacyExceptionUser[], changes: PrivacyExceptionChange[]) => PrivacyExceptionUser[];
