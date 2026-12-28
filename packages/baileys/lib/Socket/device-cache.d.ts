import { type BinaryNode, type FullJid } from '../WABinary/index.js';
export declare const deviceCacheKey: ({ user, server }: FullJid) => string;
export declare const matchesDeviceRoster: (key: string, devices: FullJid[]) => boolean;
/** An IQ-wide 406 identifies removed devices only for an all-companion request (WAWebManageE2ESessionsJob). */
export declare function refusedCompanionRosters(wireJids: string[], mapped: {
    pn: string;
    lid: string;
}[], response?: BinaryNode): string[];
