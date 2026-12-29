import { Boom } from '@hapi/boom';
import { proto } from 'protococktail';
import type { BotListInfo, BusinessAgent, CacheStore, ChatModification, ChatNoteInput, MessageUpsertType, PrivacyExceptions, SocketConfig, WABusinessProfile, WAMediaUpload, WAMessage, WAPatchCreate, WAPresence, WAPrivacyCallValue, WAPrivacyExceptionCategory, WAPrivacyGroupAddValue, WAPrivacyMessagesValue, WAPrivacyOnlineValue, WAPrivacyValue, WAReadReceiptsValue } from '../Types';
import type { ResolvedUsername, UsernameAvailability, UsernameInfo, UsernameUpdate } from '../Types';
import type { QuickReplyAction } from '../Types/Bussines.js';
import type { LabelActionBody } from '../Types/Label';
import { MessageSecretStore } from '../Utils/message-secret-store';
import { type BinaryNode } from '../WABinary';
import { USyncQuery, type USyncQueryResultList } from '../WAUSync';
export declare const buildProfilePictureQueryContent: (type: "preview" | "image", tcTokenContent?: BinaryNode[]) => BinaryNode[];
export declare const makeChatsSocket: (config: SocketConfig) => {
    serverProps: {
        /** AB prop 10518: gate tctoken on 1:1 messages. Default true (safe: avoids 463). */
        privacyTokenOn1to1: boolean;
        /** AB prop 9666: gate tctoken on profile picture IQs. WA Web default: true. */
        profilePicPrivacyToken: boolean;
        /** AB prop 14303: issue tctokens to LID instead of PN. WA Web default: false. */
        lidTrustedTokenIssueToLid: boolean;
        /** AB prop 3639: placeholder_message_resend_maximum_days_limit. WA Web default: 14 days. */
        placeholderMessageResendMaxDays: number;
        /** AB prop 4746: gate username display and peer_recipient_username (WAWebUsernameGatingUtils). WA Web default: true. */
        usernameContactDisplay: boolean;
    };
    messageSecretStore: MessageSecretStore;
    createCallLink: (type: "audio" | "video", event?: {
        startTime: number;
    }, timeoutMs?: number) => Promise<string | undefined>;
    getBotListV2: () => Promise<BotListInfo[]>;
    messageMutex: import("../Utils/make-mutex").KeyedMutex;
    receiptMutex: import("../Utils/make-mutex").KeyedMutex;
    appStatePatchMutex: import("../Utils/make-mutex").KeyedMutex;
    notificationMutex: {
        mutex<T>(code: () => Promise<T> | T): Promise<T>;
    };
    fetchPrivacySettings: (force?: boolean) => Promise<{
        [_: string]: string;
    }>;
    upsertMessage: (msg: WAMessage, type: MessageUpsertType) => Promise<void>;
    upsertInboundMessage: (msg: WAMessage, type: MessageUpsertType) => Promise<void>;
    appPatch: (patchCreate: WAPatchCreate) => Promise<void>;
    sendPresenceUpdate: (type: WAPresence, toJid?: string) => Promise<void>;
    presenceSubscribe: (toJid: string) => Promise<void>;
    profilePictureUrl: (jid: string, type?: "preview" | "image", timeoutMs?: number) => Promise<string | undefined>;
    fetchBlocklist: () => Promise<(string | undefined)[]>;
    fetchStatus: (...jids: string[]) => Promise<USyncQueryResultList[] | undefined>;
    fetchDisappearingDuration: (...jids: string[]) => Promise<USyncQueryResultList[] | undefined>;
    updateProfilePicture: (jid: string, content: WAMediaUpload, dimensions?: {
        width: number;
        height: number;
    }) => Promise<void>;
    removeProfilePicture: (jid: string) => Promise<void>;
    updateProfileStatus: (status: string, { emoji, duration }?: {
        emoji?: string;
        duration?: number;
    }) => Promise<void>;
    updateProfileName: (name: string) => Promise<void>;
    getUsername: () => Promise<UsernameInfo>;
    setUsername: (username: string) => Promise<void>;
    removeUsername: () => Promise<void>;
    checkUsernameAvailability: (username: string) => Promise<UsernameAvailability>;
    setUsernameKey: (key: string) => Promise<void>;
    removeUsernameKey: () => Promise<void>;
    resolveUsername: (username: string, { key }?: {
        key?: string;
    }) => Promise<ResolvedUsername>;
    fetchUsernames: (...jids: string[]) => Promise<{
        id: string;
        username: string | null;
    }[]>;
    learnUsernames: (updates: UsernameUpdate[]) => void;
    getKnownUsername: (jid: string) => string | undefined;
    applySyncedOwnUsername: (username: string | null) => Promise<void>;
    updateBlockStatus: (jid: string, action: "block" | "unblock") => Promise<void>;
    updateDisableLinkPreviewsPrivacy: (isPreviewsDisabled: boolean) => Promise<void>;
    updateStatusAudience: (setting: proto.SyncActionValue.IStatusPrivacyAction) => Promise<void>;
    updateStatusMute: (jid: string, muted: boolean) => Promise<void>;
    updateCallPrivacy: (value: WAPrivacyCallValue) => Promise<void>;
    updateMessagesPrivacy: (value: WAPrivacyMessagesValue) => Promise<void>;
    updateLastSeenPrivacy: (value: WAPrivacyValue) => Promise<void>;
    fetchPrivacyExceptions: (category: WAPrivacyExceptionCategory) => Promise<PrivacyExceptions>;
    updatePrivacyExceptions: (current: PrivacyExceptions, { add, remove }: {
        add?: string[];
        remove?: string[];
    }) => Promise<PrivacyExceptions>;
    updateOnlinePrivacy: (value: WAPrivacyOnlineValue) => Promise<void>;
    updateProfilePicturePrivacy: (value: WAPrivacyValue) => Promise<void>;
    updateStatusPrivacy: (value: WAPrivacyValue) => Promise<void>;
    updateReadReceiptsPrivacy: (value: WAReadReceiptsValue) => Promise<void>;
    updateGroupsAddPrivacy: (value: WAPrivacyGroupAddValue) => Promise<void>;
    updateDefaultDisappearingMode: (duration: number) => Promise<void>;
    fetchDefaultDisappearingMode: () => Promise<import("../Utils/account-notifications").DefaultDisappearingMode>;
    fetchAccountDisclosures: () => Promise<import("..").AccountDisclosure[]>;
    getBusinessProfile: (jid: string) => Promise<WABusinessProfile | void>;
    resyncAppState: (collections: readonly ("critical_unblock_low" | "regular_high" | "regular_low" | "critical_block" | "regular")[], isInitialSync: boolean) => Promise<void>;
    chatModify: (mod: ChatModification, jid: string) => Promise<void>;
    setFavorites: (orderedJids: readonly string[]) => Promise<void>;
    cleanDirtyBits: (type: "account_sync" | "groups", fromTimestamp?: number | string) => Promise<void>;
    addOrEditContact: (jid: string, contact: proto.SyncActionValue.IContactAction) => Promise<void>;
    removeContact: (jid: string) => Promise<void>;
    placeholderResendCache: CacheStore;
    getAgents: () => Promise<BusinessAgent[]>;
    getChatAssignment: (jid: string) => Promise<BusinessAgent | undefined>;
    getAssignedChats: (agent: string | BusinessAgent) => Promise<string[]>;
    assignChat: (jid: string, agent: string | BusinessAgent) => Promise<void>;
    unassignChat: (jid: string) => Promise<void>;
    reorderLabels: (orderedIds: readonly number[]) => Promise<void>;
    addLabel: (jid: string, labels: LabelActionBody) => Promise<void>;
    addChatLabel: (jid: string, labelId: string) => Promise<void>;
    removeChatLabel: (jid: string, labelId: string) => Promise<void>;
    addMessageLabel: (jid: string, messageId: string, labelId: string) => Promise<void>;
    removeMessageLabel: (jid: string, messageId: string, labelId: string) => Promise<void>;
    star: (jid: string, messages: {
        id: string;
        fromMe?: boolean;
        participant?: string | null;
    }[], star: boolean) => Promise<void>;
    upsertChatNote: (jid: string, note: ChatNoteInput) => Promise<string>;
    addOrEditQuickReply: (quickReply: QuickReplyAction) => Promise<void>;
    removeQuickReply: (timestamp: string) => Promise<void>;
    type: "md";
    ws: import("./Client").WebSocketClient;
    ev: import("..").BaileysEventEmitter<import("..").BaileysEventMap> & {
        process(handler: (events: Partial<import("..").BaileysEventMap>) => void | Promise<void>): () => void;
        buffer(): void;
        createBufferedFunction<A extends any[], T>(work: (...args: A) => Promise<T>): (...args: A) => Promise<T>;
        flush(): boolean;
        isBuffering(): boolean;
        destroy(): void;
    };
    authState: {
        creds: import("..").AuthenticationCreds;
        keys: import("..").SignalKeyStoreWithRecordTransaction;
    };
    signalRepository: import("..").SignalRepositoryWithLIDStore;
    user: import("..").Contact | undefined;
    generateMessageTag: () => string;
    query: (node: BinaryNode, timeoutMs?: number) => Promise<BinaryNode>;
    waitForMessage: <T>(msgId: string, timeoutMs?: number | undefined) => Promise<T>;
    waitForSocketOpen: () => Promise<void>;
    sendRawMessage: (data: Uint8Array | Buffer) => Promise<void>;
    sendNode: (frame: BinaryNode) => Promise<void>;
    logout: (msg?: string) => Promise<void>;
    end: (error: Error | undefined) => Promise<void>;
    connect: () => Promise<void>;
    disconnect: (error?: Error) => Promise<void>;
    destroy: (error?: Error) => Promise<void>;
    getStatus: () => import("..").SocketStatus;
    registerSocketEndHandler: (handler: (error: Error | undefined) => void | Promise<void>) => void;
    registerConnectionEndHandler: (handler: (error: Error | undefined) => void | Promise<void>) => void;
    onUnexpectedError: (err: Error | Boom, msg: string) => void;
    uploadPreKeys: (count?: number) => Promise<void>;
    uploadPreKeysToServerIfRequired: () => Promise<void>;
    digestKeyBundle: () => Promise<void>;
    rotateSignedPreKey: () => Promise<void>;
    refreshMediaConn: (forceGet?: boolean) => Promise<import("..").MediaConnInfo>;
    getMediaHost: () => string;
    requestPairingCode: (phoneNumber: string, customPairingCode?: string) => Promise<string>;
    updateServerTimeOffset: ({ attrs }: BinaryNode) => void;
    sendUnifiedSession: () => Promise<void>;
    wamBuffer: import("..").BinaryInfo;
    waitForConnectionUpdate: (check: (update: Partial<import("..").ConnectionState>) => Promise<boolean | undefined>, timeoutMs?: number) => Promise<void>;
    sendWAMBuffer: (wamBuffer: Buffer) => Promise<BinaryNode>;
    executeUSyncQuery: (usyncQuery: USyncQuery) => Promise<import("..").USyncQueryResult | undefined>;
    onWhatsApp: (...phoneNumber: string[]) => Promise<{
        jid: string;
        exists: boolean;
        lid?: string;
    }[] | undefined>;
    learnLIDMappings: (pairs: import("..").LIDMapping[]) => Promise<void>;
    fetchAccountReachoutTimelock: () => Promise<import("..").ReachoutTimelockState>;
    fetchNewChatMessageCap: () => Promise<import("..").NewChatMessageCapInfo>;
    fetchNewChatThreadCap: () => Promise<import("..").NewChatThreadCapInfo>;
};
