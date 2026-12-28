import type { SignalKeyStoreWithTransaction } from '../Types/index.js';
import type { SignalRepositoryWithLIDStore } from '../Types/Signal.js';
import type { ILogger } from '../Utils/logger.js';
type SenderKeyMemory = {
    [deviceJid: string]: boolean;
};
export type GroupSenderKeysOptions = {
    keys: SignalKeyStoreWithTransaction;
    signalRepository: SignalRepositoryWithLIDStore;
    logger: ILogger;
    /** our own device JIDs, as PN and LID */
    getOwnJids: () => string[];
    /** runs work for a group one at a time, in order with the messages sent to it */
    runForGroup: (groupJid: string, work: () => Promise<void>) => Promise<void>;
};
/**
 * Replaces our sender key in a group when someone who holds it should not read later messages with it,
 * or can't anymore: they left, removed the device, or reinstalled WhatsApp. The next message to the group
 * then creates a new key and sends it to every device.
 */
export declare const makeGroupSenderKeys: ({ keys, signalRepository, logger, getOwnJids, runForGroup }: GroupSenderKeysOptions) => {
    resolveUsers: (jids: string[]) => Promise<Set<string>>;
    getMemoryForSend: (groupJid: string) => Promise<SenderKeyMemory>;
    hasCurrentKey: (groupJid: string, deviceJid: string) => Promise<boolean>;
    replaceBeforeNextSend: (groupJid: string) => void;
    setCommunityAnnounce: (groupJid: string, isCommunityAnnounce: boolean) => void;
    rotateForUser: (jids: string[], device?: number) => Promise<void>;
    rotateForParticipants: (groupJid: string, jids: string[]) => Promise<void>;
    rotateGroup: (groupJid: string) => Promise<void>;
    onMemoryChanged: (groupJid: string, memory: SenderKeyMemory | null) => void;
};
export {};
