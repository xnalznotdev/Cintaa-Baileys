import { Boom } from '@hapi/boom';
import { proto } from 'protococktail';
import { type CommunityGroupInfo, type CommunityGroupProposal, type CommunityJoinResult, type CommunitySubgroup, type CommunitySubgroupCount, type CommunitySubgroupSuggestion, type CommunitySuggestionResult, type CommunitySuggestionTarget, type GroupMetadata, type ParticipantAction, type SocketConfig, type WAMessageKey } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
export declare const makeCommunitiesSocket: (config: SocketConfig) => {
    communityMetadata: (jid: string) => Promise<GroupMetadata>;
    communityCreate: (subject: string, body: string) => Promise<GroupMetadata | null>;
    communityCreateGroup: (subject: string, participants: string[], parentCommunityJid: string) => Promise<GroupMetadata | null>;
    communityLeave: (id: string) => Promise<void>;
    communityUpdateSubject: (jid: string, subject: string) => Promise<void>;
    communityLinkGroup: (groupJid: string, parentCommunityJid: string) => Promise<void>;
    communityUnlinkGroup: (groupJid: string, parentCommunityJid: string) => Promise<void>;
    communitySubgroups: (parent: string, hint?: string) => Promise<CommunitySubgroup[]>;
    communitySubgroupCounts: (parent: string, hint?: string) => Promise<CommunitySubgroupCount[]>;
    communityGroupInfo: (parent: string, child: string, hint?: string) => Promise<CommunityGroupInfo>;
    communityJoinGroup: (parent: string, child: string, kind?: "sub_group" | "default_sub_group") => Promise<CommunityJoinResult>;
    communityFetchLinkedGroups: (jid: string) => Promise<{
        communityJid: string;
        isCommunity: boolean;
        linkedGroups: {
            id: string | undefined;
            subject: string;
            creation: number | undefined;
            owner: string | undefined;
            size: number | undefined;
        }[];
    }>;
    communityRequestParticipantsList: (jid: string) => Promise<{
        [key: string]: string;
    }[]>;
    communityRequestParticipantsUpdate: (jid: string, participants: string[], action: "approve" | "reject") => Promise<{
        status: string;
        jid: string | undefined;
    }[]>;
    communityParticipantsUpdate: (jid: string, participants: string[], action: ParticipantAction) => Promise<{
        content: BinaryNode;
        phoneNumber?: string | undefined;
        status: string;
        jid: string | undefined;
    }[]>;
    communityUpdateDescription: (jid: string, description?: string) => Promise<void>;
    communityInviteCode: (jid: string) => Promise<string | undefined>;
    communityRevokeInvite: (jid: string) => Promise<string | undefined>;
    communityAcceptInvite: (code: string) => Promise<string | undefined>;
    /**
     * revoke a v4 invite for someone
     * @param communityJid community jid
     * @param invitedJid jid of person you invited
     * @returns true if successful
     */
    communityRevokeInviteV4: (communityJid: string, invitedJid: string) => Promise<boolean>;
    /**
     * accept a CommunityInviteMessage
     * @param key the key of the invite message, or optionally only provide the jid of the person who sent the invite
     * @param inviteMessage the message to accept
     */
    communityAcceptInviteV4: (key: string | WAMessageKey, inviteMessage: proto.Message.IGroupInviteMessage) => Promise<string | undefined>;
    communityGetInviteInfo: (code: string) => Promise<GroupMetadata>;
    communityToggleEphemeral: (jid: string, ephemeralExpiration: number) => Promise<void>;
    communitySettingUpdate: (jid: string, setting: "announcement" | "not_announcement" | "locked" | "unlocked") => Promise<void>;
    communityMemberAddMode: (jid: string, mode: "admin_add" | "all_member_add") => Promise<void>;
    communityJoinApprovalMode: (jid: string, mode: "on" | "off") => Promise<void>;
    communityAllowMemberGroupCreation: (parent: string, allowed: boolean) => Promise<void>;
    communitySuggestions: (parent: string, hint: string) => Promise<CommunitySubgroupSuggestion[]>;
    communitySuggestGroup: (parent: string, proposal: CommunityGroupProposal) => Promise<CommunitySubgroupSuggestion>;
    communityReviewSuggestions: (parent: string, suggestions: CommunitySuggestionTarget[], action: "approve" | "reject" | "cancel") => Promise<CommunitySuggestionResult[]>;
    communityTransferOwnership: (parent: string, newOwner: string) => Promise<void>;
    communityFetchAllParticipating: () => Promise<{
        [_: string]: GroupMetadata;
    }>;
    logger: import("../Utils/logger.js").ILogger;
    getCatalogProduct: (productId: string, jid?: string) => Promise<import("../index.js").Product | undefined>;
    getCollection: (id: string, { jid, limit, cursor }?: import("../index.js").GetCatalogOptions) => Promise<{
        collection: import("../index.js").CatalogCollection;
        nextPageCursor: string | undefined;
    }>;
    createCollection: (name: string, productIds: readonly string[], catalogSessionId?: string) => Promise<import("../index.js").CollectionResult>;
    updateCollection: (id: string, { name, add, remove }: import("../index.js").CollectionUpdate, catalogSessionId?: string) => Promise<import("../index.js").CollectionResult>;
    deleteCollections: (ids: readonly string[], catalogSessionId?: string) => Promise<void>;
    reorderCollections: (moves: readonly import("../index.js").CollectionMove[]) => Promise<void>;
    setProductVisibility: (productId: string, visible: boolean) => Promise<void>;
    setCartEnabled: (enabled: boolean) => Promise<boolean>;
    refreshCart: (sellerJid: string, productIds: readonly string[]) => Promise<import("../index.js").RefreshedCart>;
    getOrderDetails: (orderId: string, tokenBase64: string, sellerJid?: string) => Promise<import("../index.js").OrderDetails>;
    getCatalog: ({ jid, limit, cursor }: import("../index.js").GetCatalogOptions) => Promise<{
        products: import("../index.js").Product[];
        nextPageCursor: string | undefined;
    }>;
    getCollections: (jid?: string, limit?: number) => Promise<{
        collections: import("../index.js").CatalogCollection[];
    }>;
    productCreate: (create: import("../index.js").ProductCreate) => Promise<import("../index.js").Product>;
    productDelete: (productIds: string[]) => Promise<{
        deleted: number;
    }>;
    productUpdate: (productId: string, update: import("../index.js").ProductUpdate) => Promise<import("../index.js").Product>;
    updateBusinessProfile: (args: import("../index.js").UpdateBusinessProfileProps) => Promise<BinaryNode>;
    updateBussinesProfile: (args: import("../index.js").UpdateBusinessProfileProps) => Promise<BinaryNode>;
    updateCoverPhoto: (photo: import("../index.js").WAMediaUpload) => Promise<number>;
    removeCoverPhoto: (id: string) => Promise<BinaryNode>;
    sendMessageAck: (node: BinaryNode, errorCode?: number) => Promise<void>;
    sendRetryRequest: (node: BinaryNode, forceIncludeKeys?: boolean, statusSessionMode?: 0 | 2 | 1 | 3 | undefined, decodedStatusKind?: import("../index.js").WAMessage["statusKind"]) => Promise<void>;
    rejectCall: (callId: string, callFrom: string) => Promise<void>;
    setCallStanzaHandler: (handler: import("../index.js").CallStanzaHandler | undefined) => void;
    fetchMessageHistory: (count: number, oldestMsgKey: WAMessageKey, oldestMsgTimestamp: number | import("long").default) => Promise<string>;
    fetchRecentConversations: (conversationCount?: number, messagesPerConversation?: number) => Promise<string>;
    requestPlaceholderResend: (messageKey: WAMessageKey, msgData?: Partial<import("../index.js").WAMessage>) => Promise<string | undefined>;
    importGroupHistoryBundle: (message: import("../index.js").WAMessage) => Promise<import("../index.js").WAMessage[]>;
    messageRetryManager: import("../index.js").MessageRetryManager | null;
    userDevicesCache: import("../index.js").PossiblyExtendedCacheStore | import("@cacheable/node-cache").NodeCache<import("../index.js").FullJid[]>;
    devicesMutex: {
        mutex<T>(code: () => Promise<T> | T): Promise<T>;
    };
    scheduledMessageCache: import("../index.js").CacheStore;
    unscheduleMessage: (jid: string, key: WAMessageKey) => Promise<void>;
    issuePrivacyTokens: (jids: string[], timestamp?: number) => Promise<BinaryNode>;
    reportChat: (jid: string, { messages, subject }: import("../index.js").ReportChatOptions) => Promise<import("../index.js").ReportChatResult>;
    assertSessions: (jids: string[], force?: boolean) => Promise<boolean>;
    relayMessage: (jid: string, message: proto.IMessage, options: import("../index.js").MessageRelayOptions) => Promise<string>;
    sendGroupHistory: (groupJid: string, receivers: string[], messages: import("../index.js").WAMessage[], options?: import("../index.js").SendGroupHistoryOptions) => Promise<import("../index.js").SendGroupHistoryResult>;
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
    sendReceipt: (jid: string, participant: string | undefined, messageIds: string[], type: import("../index.js").MessageReceiptType, receiptClass?: "status") => Promise<void>;
    sendReceipts: (keys: WAMessageKey[], type: import("../index.js").MessageReceiptType) => Promise<void>;
    readMessages: (keys: WAMessageKey[], options?: {
        perChat?: boolean;
    }) => Promise<void>;
    markPlayed: ({ remoteJid, id, participant, fromMe }: WAMessageKey) => Promise<void>;
    refreshMediaConn: (forceGet?: boolean) => Promise<import("../index.js").MediaConnInfo>;
    getMediaHost: () => string;
    getMediaUrl: (directPath: string) => string;
    downloadMediaMessage: <Type extends "buffer" | "stream">(message: import("../index.js").WAMessage, type: Type, options: import("../index.js").MediaDownloadOptions, ctx?: import("../index.js").DownloadMediaMessageContext | undefined) => Promise<Type extends "buffer" ? Buffer<ArrayBufferLike> : import("stream").Transform>;
    downloadContentFromMessage: ({ mediaKey, directPath, url, fileSha256 }: import("../index.js").DownloadableMessage, type: import("../index.js").MediaType, opts?: import("../index.js").MediaDownloadOptions) => Promise<import("stream").Transform>;
    waUploadToServer: import("../index.js").WAMediaUploadFunction;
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
    getUSyncDevices: (jids: string[], useCache: boolean, ignoreZeroDevices: boolean) => Promise<(import("../index.js").JidWithDevice & {
        jid: string;
    })[]>;
    updateMemberLabel: (jid: string, memberLabel: string, { showAdminBadge }?: import("../index.js").MemberLabelOptions) => Promise<string>;
    updateMediaMessage: (message: import("../index.js").WAMessage) => Promise<import("../index.js").WAMessage>;
    sendMessage: (jid: string, content: import("../index.js").AnyMessageContent, options?: import("../index.js").MiscMessageGenerationOptions) => Promise<import("../index.js").WAMessage | undefined>;
    newsletterCreate: (name: string, description?: string) => Promise<import("../index.js").NewsletterMetadata>;
    newsletterUpdate: (jid: string, updates: import("../index.js").NewsletterUpdate) => Promise<unknown>;
    newsletterSubscribers: (jid: string) => Promise<{
        subscribers: number;
    }>;
    newsletterMetadata: (type: "invite" | "jid", key: string) => Promise<import("../index.js").NewsletterMetadata | null>;
    newsletterFollow: (jid: string) => Promise<unknown>;
    newsletterUnfollow: (jid: string) => Promise<unknown>;
    newsletterMute: (jid: string) => Promise<unknown>;
    newsletterUnmute: (jid: string) => Promise<unknown>;
    newsletterUpdateName: (jid: string, name: string) => Promise<unknown>;
    newsletterUpdateDescription: (jid: string, description: string) => Promise<unknown>;
    newsletterUpdatePicture: (jid: string, content: import("../index.js").WAMediaUpload) => Promise<unknown>;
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
    groupMetadataBatch: (jids: string[]) => Promise<import("../index.js").GroupBatchMetadataResult>;
    groupCreate: (subject: string, participants: string[], options?: import("../index.js").GroupCreateOptions) => Promise<GroupMetadata>;
    groupLeave: (id: string) => Promise<void>;
    groupUpdateSubject: (jid: string, subject: string) => Promise<void>;
    groupRequestParticipantsList: (jid: string) => Promise<{
        [key: string]: string;
    }[]>;
    groupMembershipRequests: (jid: string) => Promise<import("../index.js").GroupMembershipRequest[]>;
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
    groupParticipantsUpdate: (jid: string, participants: string[], action: ParticipantAction) => Promise<import("../index.js").ParticipantUpdateResult[]>;
    groupUpdateDescription: (jid: string, description?: string) => Promise<void>;
    groupInviteCode: (jid: string) => Promise<string | undefined>;
    groupRevokeInvite: (jid: string) => Promise<string | undefined>;
    groupJoinByCode: (code: string) => Promise<import("../index.js").GroupJoinResult>;
    groupAcceptInvite: (code: string) => Promise<string | undefined>;
    groupRevokeInviteV4: (groupJid: string, invitedJid: string) => Promise<boolean>;
    groupAcceptInviteV4: (key: string | WAMessageKey, inviteMessage: proto.Message.IGroupInviteMessage) => Promise<string | undefined>;
    groupJoinByInvite: (invite: proto.Message.IGroupInviteMessage, key: string | WAMessageKey) => Promise<import("../index.js").GroupJoinResult>;
    groupInvitePicture: (source: import("../index.js").GroupInvitePictureSource, type?: "preview" | "image") => Promise<string | undefined>;
    groupGetInviteInfoV4: (invite: proto.Message.IGroupInviteMessage, inviter: string) => Promise<GroupMetadata>;
    groupGetInviteInfo: (code: string) => Promise<GroupMetadata>;
    groupToggleEphemeral: (jid: string, ephemeralExpiration: number) => Promise<void>;
    groupSettingUpdate: (jid: string, setting: "announcement" | "not_announcement" | "locked" | "unlocked") => Promise<void>;
    groupMemberLinkMode: (jid: string, mode: import("../index.js").GroupMemberLinkMode) => Promise<void>;
    groupRestrictForwarded: (jid: string, enabled: boolean) => Promise<void>;
    groupMemberAddMode: (jid: string, mode: "admin_add" | "all_member_add") => Promise<void>;
    groupAllowAdminReports: (jid: string, allow: boolean) => Promise<void>;
    groupFetchAdminReports: (jid: string) => Promise<import("../index.js").GroupAdminReport[]>;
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
    messageSecretStore: import("../index.js").MessageSecretStore;
    createCallLink: (type: "audio" | "video", event?: {
        startTime: number;
    }, timeoutMs?: number) => Promise<string | undefined>;
    getBotListV2: () => Promise<import("../index.js").BotListInfo[]>;
    messageMutex: import("../Utils/make-mutex.js").KeyedMutex;
    receiptMutex: import("../Utils/make-mutex.js").KeyedMutex;
    appStatePatchMutex: import("../Utils/make-mutex.js").KeyedMutex;
    notificationMutex: {
        mutex<T>(code: () => Promise<T> | T): Promise<T>;
    };
    upsertMessage: (msg: import("../index.js").WAMessage, type: import("../index.js").MessageUpsertType) => Promise<void>;
    upsertInboundMessage: (msg: import("../index.js").WAMessage, type: import("../index.js").MessageUpsertType) => Promise<void>;
    appPatch: (patchCreate: import("../index.js").WAPatchCreate) => Promise<void>;
    sendPresenceUpdate: (type: import("../index.js").WAPresence, toJid?: string) => Promise<void>;
    presenceSubscribe: (toJid: string) => Promise<void>;
    profilePictureUrl: (jid: string, type?: "preview" | "image", timeoutMs?: number) => Promise<string | undefined>;
    fetchBlocklist: () => Promise<(string | undefined)[]>;
    fetchStatus: (...jids: string[]) => Promise<import("../index.js").USyncQueryResultList[] | undefined>;
    fetchDisappearingDuration: (...jids: string[]) => Promise<import("../index.js").USyncQueryResultList[] | undefined>;
    updateProfilePicture: (jid: string, content: import("../index.js").WAMediaUpload, dimensions?: {
        width: number;
        height: number;
    }) => Promise<void>;
    removeProfilePicture: (jid: string) => Promise<void>;
    updateProfileStatus: (status: string, { emoji, duration }?: {
        emoji?: string;
        duration?: number;
    }) => Promise<void>;
    updateProfileName: (name: string) => Promise<void>;
    getUsername: () => Promise<import("../index.js").UsernameInfo>;
    setUsername: (username: string) => Promise<void>;
    removeUsername: () => Promise<void>;
    checkUsernameAvailability: (username: string) => Promise<import("../index.js").UsernameAvailability>;
    setUsernameKey: (key: string) => Promise<void>;
    removeUsernameKey: () => Promise<void>;
    resolveUsername: (username: string, { key }?: {
        key?: string;
    }) => Promise<import("../index.js").ResolvedUsername>;
    fetchUsernames: (...jids: string[]) => Promise<{
        id: string;
        username: string | null;
    }[]>;
    learnUsernames: (updates: import("../index.js").UsernameUpdate[]) => void;
    getKnownUsername: (jid: string) => string | undefined;
    applySyncedOwnUsername: (username: string | null) => Promise<void>;
    updateBlockStatus: (jid: string, action: "block" | "unblock") => Promise<void>;
    updateDisableLinkPreviewsPrivacy: (isPreviewsDisabled: boolean) => Promise<void>;
    updateStatusAudience: (setting: proto.SyncActionValue.IStatusPrivacyAction) => Promise<void>;
    updateStatusMute: (jid: string, muted: boolean) => Promise<void>;
    updateCallPrivacy: (value: import("../index.js").WAPrivacyCallValue) => Promise<void>;
    updateMessagesPrivacy: (value: import("../index.js").WAPrivacyMessagesValue) => Promise<void>;
    updateLastSeenPrivacy: (value: import("../index.js").WAPrivacyValue) => Promise<void>;
    fetchPrivacyExceptions: (category: import("../index.js").WAPrivacyExceptionCategory) => Promise<import("../index.js").PrivacyExceptions>;
    updatePrivacyExceptions: (current: import("../index.js").PrivacyExceptions, { add, remove }: {
        add?: string[];
        remove?: string[];
    }) => Promise<import("../index.js").PrivacyExceptions>;
    updateOnlinePrivacy: (value: import("../index.js").WAPrivacyOnlineValue) => Promise<void>;
    updateProfilePicturePrivacy: (value: import("../index.js").WAPrivacyValue) => Promise<void>;
    updateStatusPrivacy: (value: import("../index.js").WAPrivacyValue) => Promise<void>;
    updateReadReceiptsPrivacy: (value: import("../index.js").WAReadReceiptsValue) => Promise<void>;
    updateGroupsAddPrivacy: (value: import("../index.js").WAPrivacyGroupAddValue) => Promise<void>;
    updateDefaultDisappearingMode: (duration: number) => Promise<void>;
    fetchDefaultDisappearingMode: () => Promise<import("../Utils/account-notifications.js").DefaultDisappearingMode>;
    fetchAccountDisclosures: () => Promise<import("../index.js").AccountDisclosure[]>;
    getBusinessProfile: (jid: string) => Promise<import("../index.js").WABusinessProfile | void>;
    resyncAppState: (collections: readonly ("critical_unblock_low" | "regular_high" | "regular_low" | "critical_block" | "regular")[], isInitialSync: boolean) => Promise<void>;
    chatModify: (mod: import("../index.js").ChatModification, jid: string) => Promise<void>;
    setFavorites: (orderedJids: readonly string[]) => Promise<void>;
    cleanDirtyBits: (type: "account_sync" | "groups", fromTimestamp?: number | string) => Promise<void>;
    addOrEditContact: (jid: string, contact: proto.SyncActionValue.IContactAction) => Promise<void>;
    removeContact: (jid: string) => Promise<void>;
    placeholderResendCache: import("../index.js").CacheStore;
    getAgents: () => Promise<import("../index.js").BusinessAgent[]>;
    getChatAssignment: (jid: string) => Promise<import("../index.js").BusinessAgent | undefined>;
    getAssignedChats: (agent: string | import("../index.js").BusinessAgent) => Promise<string[]>;
    assignChat: (jid: string, agent: string | import("../index.js").BusinessAgent) => Promise<void>;
    unassignChat: (jid: string) => Promise<void>;
    reorderLabels: (orderedIds: readonly number[]) => Promise<void>;
    addLabel: (jid: string, labels: import("../index.js").LabelActionBody) => Promise<void>;
    addChatLabel: (jid: string, labelId: string) => Promise<void>;
    removeChatLabel: (jid: string, labelId: string) => Promise<void>;
    addMessageLabel: (jid: string, messageId: string, labelId: string) => Promise<void>;
    removeMessageLabel: (jid: string, messageId: string, labelId: string) => Promise<void>;
    star: (jid: string, messages: {
        id: string;
        fromMe?: boolean;
        participant?: string | null;
    }[], star: boolean) => Promise<void>;
    upsertChatNote: (jid: string, note: import("../index.js").ChatNoteInput) => Promise<string>;
    addOrEditQuickReply: (quickReply: import("../Types/Bussines.js").QuickReplyAction) => Promise<void>;
    removeQuickReply: (timestamp: string) => Promise<void>;
    type: "md";
    ws: import("./Client/index.js").WebSocketClient;
    ev: import("../index.js").BaileysEventEmitter<import("../index.js").BaileysEventMap> & {
        process(handler: (events: Partial<import("../index.js").BaileysEventMap>) => void | Promise<void>): () => void;
        buffer(): void;
        createBufferedFunction<A extends any[], T>(work: (...args: A) => Promise<T>): (...args: A) => Promise<T>;
        flush(): boolean;
        isBuffering(): boolean;
        destroy(): void;
    };
    authState: {
        creds: import("../index.js").AuthenticationCreds;
        keys: import("../index.js").SignalKeyStoreWithRecordTransaction;
    };
    signalRepository: import("../index.js").SignalRepositoryWithLIDStore;
    user: import("../index.js").Contact | undefined;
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
    getStatus: () => import("../index.js").SocketStatus;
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
    wamBuffer: import("../index.js").BinaryInfo;
    waitForConnectionUpdate: (check: (update: Partial<import("../index.js").ConnectionState>) => Promise<boolean | undefined>, timeoutMs?: number) => Promise<void>;
    sendWAMBuffer: (wamBuffer: Buffer) => Promise<BinaryNode>;
    executeUSyncQuery: (usyncQuery: import("../index.js").USyncQuery) => Promise<import("../index.js").USyncQueryResult | undefined>;
    onWhatsApp: (...phoneNumber: string[]) => Promise<{
        jid: string;
        exists: boolean;
        lid?: string;
    }[] | undefined>;
    learnLIDMappings: (pairs: import("../index.js").LIDMapping[]) => Promise<void>;
    fetchAccountReachoutTimelock: () => Promise<import("../index.js").ReachoutTimelockState>;
    fetchNewChatMessageCap: () => Promise<import("../index.js").NewChatMessageCapInfo>;
    fetchNewChatThreadCap: () => Promise<import("../index.js").NewChatThreadCapInfo>;
};
export declare const extractCommunityMetadata: (result: BinaryNode) => GroupMetadata;
