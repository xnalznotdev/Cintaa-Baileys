import NodeCache from '@cacheable/node-cache';
import { Boom } from '@hapi/boom';
import type { LRUCache } from 'lru-cache';
import { proto } from 'protococktail';
import type { AnyMessageContent, AuthenticationCreds, CacheStore, GroupMetadata, LIDMapping, MemberLabelOptions, MessageReceiptType, MessageRelayOptions, MiscMessageGenerationOptions, ReportChatOptions, ReportChatResult, SendGroupHistoryOptions, SendGroupHistoryResult, SocketConfig, WAMessage, WAMessageKey } from '../Types';
import { type MediaDownloadOptions, MessageRetryManager } from '../Utils';
import { type BinaryNode, type FullJid, type JidWithDevice } from '../WABinary';
import { USyncQuery } from '../WAUSync';
export type PendingNewsletterAck = {
    distributionHash?: string;
    mutation: boolean;
    result: Promise<BinaryNode | Boom>;
    finish: (ack?: BinaryNode | Boom) => void;
    cancelExpiry?: () => void;
    /** Callers currently waiting for this ACK. Retention does not end the entry while one is waiting. */
    waiters?: number;
    /** Retention ran out while someone was waiting; the last waiter to leave ends the entry. */
    expired?: boolean;
};
export declare const newsletterAckKey: (jid: string, id: string) => string;
export declare const messageAckKey: (jid: string, id: string) => string;
/** Remember a group status post ID for 24h so subsequent deletes/reactions/reads auto-flag it */
export declare const rememberGroupStatusId: (owner: object, groupJid: string, id: string) => void;
export declare const isKnownGroupStatusId: (owner: object, groupJid: string, id: string) => boolean;
export declare const makeMessagesSocket: (config: SocketConfig, pendingMessageAcks?: Map<string, PendingNewsletterAck>, newsletterServerIds?: LRUCache<string, string>, sentMessageRecipients?: LRUCache<string, Set<string>>) => {
    userDevicesCache: import("..").PossiblyExtendedCacheStore | NodeCache<FullJid[]>;
    devicesMutex: {
        mutex<T>(code: () => Promise<T> | T): Promise<T>;
    };
    scheduledMessageCache: CacheStore;
    unscheduleMessage: (jid: string, key: WAMessageKey) => Promise<void>;
    issuePrivacyTokens: (jids: string[], timestamp?: number) => Promise<BinaryNode>;
    reportChat: (jid: string, { messages, subject }: ReportChatOptions) => Promise<ReportChatResult>;
    assertSessions: (jids: string[], force?: boolean) => Promise<boolean>;
    relayMessage: (jid: string, message: proto.IMessage, options: MessageRelayOptions) => Promise<string>;
    sendGroupHistory: (groupJid: string, receivers: string[], messages: WAMessage[], options?: SendGroupHistoryOptions) => Promise<SendGroupHistoryResult>;
    resetGroupSenderKeyMemory: (jid: string) => Promise<void>;
    forgetGroupSenderKey: (groupJid: string, deviceJid: string) => Promise<void>;
    groupSenderKeys: {
        resolveUsers: (jids: string[]) => Promise<Set<string>>;
        getMemoryForSend: (groupJid: string) => Promise<{
            [deviceJid: string]: boolean;
        }>;
        hasCurrentKey: (groupJid: string, deviceJid: string) => Promise<boolean>;
        replaceBeforeNextSend: (groupJid: string) => void;
        setCommunityAnnounce: (groupJid: string, isCommunityAnnounce: boolean) => void;
        rotateForUser: (jids: string[], device?: number) => Promise<void>;
        rotateForParticipants: (groupJid: string, jids: string[]) => Promise<void>;
        rotateGroup: (groupJid: string) => Promise<void>;
        onMemoryChanged: (groupJid: string, memory: {
            [deviceJid: string]: boolean;
        } | null) => void;
    };
    sendReceipt: (jid: string, participant: string | undefined, messageIds: string[], type: MessageReceiptType, receiptClass?: "status") => Promise<void>;
    sendReceipts: (keys: WAMessageKey[], type: MessageReceiptType) => Promise<void>;
    readMessages: (keys: WAMessageKey[], options?: {
        perChat?: boolean;
    }) => Promise<void>;
    markPlayed: ({ remoteJid, id, participant, fromMe }: WAMessageKey) => Promise<void>;
    refreshMediaConn: (forceGet?: boolean) => Promise<import("..").MediaConnInfo>;
    getMediaHost: () => string;
    /** Build a media URL using the socket's current `media_conn` host. */
    getMediaUrl: (directPath: string) => string;
    /**
     * Download a media message via the per-socket `media_conn` host. Same
     * signature as the standalone utility; pass `options.host` to
     * override the auto-injected default.
     */
    downloadMediaMessage: <Type extends "buffer" | "stream">(message: WAMessage, type: Type, options: MediaDownloadOptions, ctx?: import("..").DownloadMediaMessageContext | undefined) => Promise<Type extends "buffer" ? Buffer<ArrayBufferLike> : import("stream").Transform>;
    /**
     * Lower-level helper if you already have a `DownloadableMessage`
     * (e.g. extracted from a quoted message). Auto-injects the
     * socket's `mediaHost`.
     */
    downloadContentFromMessage: ({ mediaKey, directPath, url, fileSha256 }: import("..").DownloadableMessage, type: import("..").MediaType, opts?: MediaDownloadOptions) => Promise<import("stream").Transform>;
    waUploadToServer: import("..").WAMediaUploadFunction;
    fetchPrivacySettings: (force?: boolean) => Promise<{
        [_: string]: string;
    }>;
    sendPeerDataOperationMessage: (pdoMessage: proto.Message.IPeerDataOperationRequestMessage) => Promise<string>;
    createParticipantNodes: (recipientJids: string[], message: proto.IMessage, extraAttrs?: BinaryNode["attrs"], dsmMessage?: proto.IMessage, optional?: boolean, patchInteractive?: boolean) => Promise<{
        nodes: BinaryNode[];
        shouldIncludeDeviceIdentity: boolean;
        failures?: undefined;
    } | {
        nodes: BinaryNode[];
        shouldIncludeDeviceIdentity: boolean;
        failures: {
            jid: string;
            cause: unknown;
        }[];
    }>;
    getUSyncDevices: (jids: string[], useCache: boolean, ignoreZeroDevices: boolean) => Promise<(JidWithDevice & {
        jid: string;
    })[]>;
    messageRetryManager: MessageRetryManager | null;
    updateMemberLabel: (jid: string, memberLabel: string, { showAdminBadge }?: MemberLabelOptions) => Promise<string>;
    updateMediaMessage: (message: WAMessage) => Promise<WAMessage>;
    sendMessage: (jid: string, content: AnyMessageContent, options?: MiscMessageGenerationOptions) => Promise<WAMessage | undefined>;
    newsletterCreate: (name: string, description?: string) => Promise<import("..").NewsletterMetadata>;
    newsletterUpdate: (jid: string, updates: import("..").NewsletterUpdate) => Promise<unknown>;
    newsletterSubscribers: (jid: string) => Promise<{
        subscribers: number;
    }>;
    newsletterMetadata: (type: "invite" | "jid", key: string) => Promise<import("..").NewsletterMetadata | null>;
    newsletterFollow: (jid: string) => Promise<unknown>;
    newsletterUnfollow: (jid: string) => Promise<unknown>;
    newsletterMute: (jid: string) => Promise<unknown>;
    newsletterUnmute: (jid: string) => Promise<unknown>;
    newsletterUpdateName: (jid: string, name: string) => Promise<unknown>;
    newsletterUpdateDescription: (jid: string, description: string) => Promise<unknown>;
    newsletterUpdatePicture: (jid: string, content: import("..").WAMediaUpload) => Promise<unknown>;
    newsletterRemovePicture: (jid: string) => Promise<unknown>;
    newsletterReactMessage: (jid: string, serverId: string, reaction?: string) => Promise<void>;
    newsletterFetchMessages: (jid: string, count: number, since?: number, after?: number, before?: number) => Promise<BinaryNode>;
    subscribeNewsletterUpdates: (jid: string) => Promise<{
        duration: string;
    } | null>;
    newsletterAdminCount: (jid: string) => Promise<number>;
    newsletterAdminCapabilities: () => Promise<Record<string, string[]>>;
    newsletterChangeOwner: (jid: string, newOwnerJid: string) => Promise<void>;
    newsletterDemote: (jid: string, userJid: string) => Promise<void>;
    newsletterDelete: (jid: string) => Promise<void>;
    groupMetadata: (jid: string) => Promise<GroupMetadata>;
    groupMetadataBatch: (jids: string[]) => Promise<import("..").GroupBatchMetadataResult>;
    groupCreate: (subject: string, participants: string[], options?: import("..").GroupCreateOptions) => Promise<GroupMetadata>;
    groupLeave: (id: string) => Promise<void>;
    groupUpdateSubject: (jid: string, subject: string) => Promise<void>;
    groupRequestParticipantsList: (jid: string) => Promise<{
        [key: string]: string;
    }[]>;
    groupMembershipRequests: (jid: string) => Promise<import("..").GroupMembershipRequest[]>;
    groupCancelMembershipRequests: (jid: string, participants: string[]) => Promise<{
        username?: string | undefined;
        phoneNumber?: string | undefined;
        jid: string;
        status: string;
    }[]>;
    groupRequestParticipantsUpdate: (jid: string, participants: string[], action: "approve" | "reject") => Promise<{
        status: string;
        jid: string | undefined;
    }[]>;
    groupParticipantsUpdate: (jid: string, participants: string[], action: import("..").ParticipantAction) => Promise<import("..").ParticipantUpdateResult[]>;
    groupUpdateDescription: (jid: string, description?: string) => Promise<void>;
    groupInviteCode: (jid: string) => Promise<string | undefined>;
    groupRevokeInvite: (jid: string) => Promise<string | undefined>;
    groupJoinByCode: (code: string) => Promise<import("..").GroupJoinResult>;
    groupAcceptInvite: (code: string) => Promise<string | undefined>;
    groupRevokeInviteV4: (groupJid: string, invitedJid: string) => Promise<boolean>;
    groupAcceptInviteV4: (key: string | WAMessageKey, inviteMessage: proto.Message.IGroupInviteMessage) => Promise<string | undefined>;
    groupJoinByInvite: (invite: proto.Message.IGroupInviteMessage, key: string | WAMessageKey) => Promise<import("..").GroupJoinResult>;
    groupInvitePicture: (source: import("..").GroupInvitePictureSource, type?: "preview" | "image") => Promise<string | undefined>;
    groupGetInviteInfoV4: (invite: proto.Message.IGroupInviteMessage, inviter: string) => Promise<GroupMetadata>;
    groupGetInviteInfo: (code: string) => Promise<GroupMetadata>;
    groupToggleEphemeral: (jid: string, ephemeralExpiration: number) => Promise<void>;
    groupSettingUpdate: (jid: string, setting: "announcement" | "not_announcement" | "locked" | "unlocked") => Promise<void>;
    groupMemberLinkMode: (jid: string, mode: import("..").GroupMemberLinkMode) => Promise<void>;
    groupRestrictForwarded: (jid: string, enabled: boolean) => Promise<void>;
    groupMemberAddMode: (jid: string, mode: "admin_add" | "all_member_add") => Promise<void>;
    groupAllowAdminReports: (jid: string, allow: boolean) => Promise<void>;
    groupFetchAdminReports: (jid: string) => Promise<import("..").GroupAdminReport[]>;
    groupReportMessageToAdmins: (jid: string, messageId: string) => Promise<void>;
    groupMemberShareHistoryMode: (jid: string, mode: "admin_share" | "all_member_share") => Promise<void>;
    groupJoinApprovalMode: (jid: string, mode: "on" | "off") => Promise<void>;
    groupFetchAllParticipating: () => Promise<{
        [_: string]: GroupMetadata;
    }>;
    serverProps: {
        privacyTokenOn1to1: boolean;
        profilePicPrivacyToken: boolean;
        lidTrustedTokenIssueToLid: boolean;
        placeholderMessageResendMaxDays: number;
        usernameContactDisplay: boolean;
    };
    messageSecretStore: import("..").MessageSecretStore;
    createCallLink: (type: "audio" | "video", event?: {
        startTime: number;
    }, timeoutMs?: number) => Promise<string | undefined>;
    getBotListV2: () => Promise<import("..").BotListInfo[]>;
    messageMutex: import("../Utils/make-mutex").KeyedMutex;
    receiptMutex: import("../Utils/make-mutex").KeyedMutex;
    appStatePatchMutex: import("../Utils/make-mutex").KeyedMutex;
    notificationMutex: {
        mutex<T>(code: () => Promise<T> | T): Promise<T>;
    };
    upsertMessage: (msg: WAMessage, type: import("..").MessageUpsertType) => Promise<void>;
    upsertInboundMessage: (msg: WAMessage, type: import("..").MessageUpsertType) => Promise<void>;
    appPatch: (patchCreate: import("..").WAPatchCreate) => Promise<void>;
    sendPresenceUpdate: (type: import("..").WAPresence, toJid?: string) => Promise<void>;
    presenceSubscribe: (toJid: string) => Promise<void>;
    profilePictureUrl: (jid: string, type?: "preview" | "image", timeoutMs?: number) => Promise<string | undefined>;
    fetchBlocklist: () => Promise<(string | undefined)[]>;
    fetchStatus: (...jids: string[]) => Promise<import("..").USyncQueryResultList[] | undefined>;
    fetchDisappearingDuration: (...jids: string[]) => Promise<import("..").USyncQueryResultList[] | undefined>;
    updateProfilePicture: (jid: string, content: import("..").WAMediaUpload, dimensions?: {
        width: number;
        height: number;
    }) => Promise<void>;
    removeProfilePicture: (jid: string) => Promise<void>;
    updateProfileStatus: (status: string, { emoji, duration }?: {
        emoji?: string;
        duration?: number;
    }) => Promise<void>;
    updateProfileName: (name: string) => Promise<void>;
    getUsername: () => Promise<import("..").UsernameInfo>;
    setUsername: (username: string) => Promise<void>;
    removeUsername: () => Promise<void>;
    checkUsernameAvailability: (username: string) => Promise<import("..").UsernameAvailability>;
    setUsernameKey: (key: string) => Promise<void>;
    removeUsernameKey: () => Promise<void>;
    resolveUsername: (username: string, { key }?: {
        key?: string;
    }) => Promise<import("..").ResolvedUsername>;
    fetchUsernames: (...jids: string[]) => Promise<{
        id: string;
        username: string | null;
    }[]>;
    learnUsernames: (updates: import("..").UsernameUpdate[]) => void;
    getKnownUsername: (jid: string) => string | undefined;
    applySyncedOwnUsername: (username: string | null) => Promise<void>;
    updateBlockStatus: (jid: string, action: "block" | "unblock") => Promise<void>;
    updateDisableLinkPreviewsPrivacy: (isPreviewsDisabled: boolean) => Promise<void>;
    updateStatusAudience: (setting: proto.SyncActionValue.IStatusPrivacyAction) => Promise<void>;
    updateStatusMute: (jid: string, muted: boolean) => Promise<void>;
    updateCallPrivacy: (value: import("..").WAPrivacyCallValue) => Promise<void>;
    updateMessagesPrivacy: (value: import("..").WAPrivacyMessagesValue) => Promise<void>;
    updateLastSeenPrivacy: (value: import("..").WAPrivacyValue) => Promise<void>;
    fetchPrivacyExceptions: (category: import("..").WAPrivacyExceptionCategory) => Promise<import("..").PrivacyExceptions>;
    updatePrivacyExceptions: (current: import("..").PrivacyExceptions, { add, remove }: {
        add?: string[];
        remove?: string[];
    }) => Promise<import("..").PrivacyExceptions>;
    updateOnlinePrivacy: (value: import("..").WAPrivacyOnlineValue) => Promise<void>;
    updateProfilePicturePrivacy: (value: import("..").WAPrivacyValue) => Promise<void>;
    updateStatusPrivacy: (value: import("..").WAPrivacyValue) => Promise<void>;
    updateReadReceiptsPrivacy: (value: import("..").WAReadReceiptsValue) => Promise<void>;
    updateGroupsAddPrivacy: (value: import("..").WAPrivacyGroupAddValue) => Promise<void>;
    updateDefaultDisappearingMode: (duration: number) => Promise<void>;
    fetchDefaultDisappearingMode: () => Promise<import("../Utils/account-notifications").DefaultDisappearingMode>;
    fetchAccountDisclosures: () => Promise<import("..").AccountDisclosure[]>;
    getBusinessProfile: (jid: string) => Promise<import("..").WABusinessProfile | void>;
    resyncAppState: (collections: readonly ("critical_unblock_low" | "regular_high" | "regular_low" | "critical_block" | "regular")[], isInitialSync: boolean) => Promise<void>;
    chatModify: (mod: import("..").ChatModification, jid: string) => Promise<void>;
    setFavorites: (orderedJids: readonly string[]) => Promise<void>;
    cleanDirtyBits: (type: "account_sync" | "groups", fromTimestamp?: number | string) => Promise<void>;
    addOrEditContact: (jid: string, contact: proto.SyncActionValue.IContactAction) => Promise<void>;
    removeContact: (jid: string) => Promise<void>;
    placeholderResendCache: CacheStore;
    getAgents: () => Promise<import("..").BusinessAgent[]>;
    getChatAssignment: (jid: string) => Promise<import("..").BusinessAgent | undefined>;
    getAssignedChats: (agent: string | import("..").BusinessAgent) => Promise<string[]>;
    assignChat: (jid: string, agent: string | import("..").BusinessAgent) => Promise<void>;
    unassignChat: (jid: string) => Promise<void>;
    reorderLabels: (orderedIds: readonly number[]) => Promise<void>;
    addLabel: (jid: string, labels: import("..").LabelActionBody) => Promise<void>;
    addChatLabel: (jid: string, labelId: string) => Promise<void>;
    removeChatLabel: (jid: string, labelId: string) => Promise<void>;
    addMessageLabel: (jid: string, messageId: string, labelId: string) => Promise<void>;
    removeMessageLabel: (jid: string, messageId: string, labelId: string) => Promise<void>;
    star: (jid: string, messages: {
        id: string;
        fromMe?: boolean;
        participant?: string | null;
    }[], star: boolean) => Promise<void>;
    upsertChatNote: (jid: string, note: import("..").ChatNoteInput) => Promise<string>;
    addOrEditQuickReply: (quickReply: import("../Types/Bussines").QuickReplyAction) => Promise<void>;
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
        creds: AuthenticationCreds;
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
    learnLIDMappings: (pairs: LIDMapping[]) => Promise<void>;
    fetchAccountReachoutTimelock: () => Promise<import("..").ReachoutTimelockState>;
    fetchNewChatMessageCap: () => Promise<import("..").NewChatMessageCapInfo>;
    fetchNewChatThreadCap: () => Promise<import("..").NewChatThreadCapInfo>;
};
