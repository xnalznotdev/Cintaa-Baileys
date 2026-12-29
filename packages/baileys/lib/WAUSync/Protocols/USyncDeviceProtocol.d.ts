import type { USyncQueryProtocol } from '../../Types/USync.js';
import { type BinaryNode } from '../../WABinary/index.js';
/** The signed list of a user's devices. */
export type KeyIndexData = {
    /** When it was made, in Unix seconds. */
    timestamp: number;
    /** The list, signed by their phone. */
    signedKeyIndex?: Uint8Array;
    /** When a newer list is expected, in Unix seconds. */
    expectedTimestamp?: number;
};
/** One device. */
export type DeviceListData = {
    /** Its number. The phone is `0`. */
    id: number;
    /** The number of its key in the signed list. */
    keyIndex?: number;
    /** Whether it runs on Meta's servers. */
    isHosted?: boolean;
};
/** A user's devices. */
export type ParsedDeviceInfo = {
    /** The devices. */
    deviceList?: DeviceListData[];
    /** The signed list. */
    keyIndex?: KeyIndexData;
};
/** Asks WhatsApp for users' devices. Add it with `withDeviceProtocol()`. */
export declare class USyncDeviceProtocol implements USyncQueryProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(): BinaryNode | null;
    parser(node: BinaryNode): ParsedDeviceInfo;
}
