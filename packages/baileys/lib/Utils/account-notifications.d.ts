import type { AccountDisclosure, AccountNotice, AccountSettings, ContactNumberChange } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
export type DefaultDisappearingMode = {
    duration: number;
    timestamp: number;
};
/** reads the timer for new chats, or `undefined` when the node only says that it changed */
export declare const parseDisappearingMode: (node: BinaryNode | undefined) => DefaultDisappearingMode | undefined;
/** the account settings with a new timer, or `undefined` when they already have it or a newer one */
export declare const withDisappearingMode: (settings: AccountSettings, { duration, timestamp }: DefaultDisappearingMode) => AccountSettings | undefined;
/** reads the `<notice>` or `<tos>` of an account_sync notification (WAWebHandleAccountSyncNotification) */
export declare const parseAccountNotices: (child: BinaryNode) => AccountNotice[];
/** reads the answer to `<get_user_disclosures>` (WASmaxUserNoticeGetDisclosuresRPC) */
export declare const parseAccountDisclosures: (reply: BinaryNode) => AccountDisclosure[];
/** reads the `<modify>` of a contacts notification, or `undefined` when an address is missing or malformed */
export declare const parseNumberChange: (modify: BinaryNode, t: string | undefined) => ContactNumberChange | undefined;
/**
 * Makes the check that lets a change of an address through once, and never after a newer change of an address in it.
 * The server can send a notification again, and an old one must not undo what came later. It remembers the last
 * changes of this socket only.
 *
 * The check returns nothing for a change to ignore. For others it returns a function to call once the change is
 * handled: until then the same change is let through again.
 */
export declare const makeAddressChangeFilter: () => (from: string, to: string, timestamp?: number, otherAddresses?: (string | undefined)[]) => (() => void) | undefined;
