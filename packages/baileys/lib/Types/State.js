import { Boom } from '@hapi/boom';
/** How far the socket is with catching up after it connects. */
export var SyncState;
(function (SyncState) {
    /** The socket is connecting, but we haven't received pending notifications yet. */
    SyncState[SyncState["Connecting"] = 0] = "Connecting";
    /** Pending notifications received. Buffering events until we decide whether to sync or not. */
    SyncState[SyncState["AwaitingInitialSync"] = 1] = "AwaitingInitialSync";
    /** The initial app state sync (history, etc.) is in progress. Buffering continues. */
    SyncState[SyncState["Syncing"] = 2] = "Syncing";
    /** Initial sync is complete, or was skipped. The socket is fully operational and events are processed in real-time. */
    SyncState[SyncState["Online"] = 3] = "Online";
})(SyncState || (SyncState = {}));
/** Why WhatsApp restricted an account. */
export var ReachoutTimelockEnforcementType;
(function (ReachoutTimelockEnforcementType) {
    /** The business sells alcohol. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_ALCOHOL"] = "BIZ_COMMERCE_VIOLATION_ALCOHOL";
    /** The business sells adult products or services. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_ADULT"] = "BIZ_COMMERCE_VIOLATION_ADULT";
    /** The business sells animals. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_ANIMALS"] = "BIZ_COMMERCE_VIOLATION_ANIMALS";
    /** The business sells body parts or fluids. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_BODY_PARTS_FLUIDS"] = "BIZ_COMMERCE_VIOLATION_BODY_PARTS_FLUIDS";
    /** The business offers dating services. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DATING"] = "BIZ_COMMERCE_VIOLATION_DATING";
    /** The business sells digital services or products that aren't allowed. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DIGITAL_SERVICES_PRODUCTS"] = "BIZ_COMMERCE_VIOLATION_DIGITAL_SERVICES_PRODUCTS";
    /** The business sells drugs. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DRUGS"] = "BIZ_COMMERCE_VIOLATION_DRUGS";
    /** The business sells over-the-counter drugs. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DRUGS_ONLY_OTC"] = "BIZ_COMMERCE_VIOLATION_DRUGS_ONLY_OTC";
    /** The business offers gambling. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_GAMBLING"] = "BIZ_COMMERCE_VIOLATION_GAMBLING";
    /** The business sells healthcare products that aren't allowed. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_HEALTHCARE"] = "BIZ_COMMERCE_VIOLATION_HEALTHCARE";
    /** The business sells real, virtual or fake currency. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_REAL_FAKE_CURRENCY"] = "BIZ_COMMERCE_VIOLATION_REAL_FAKE_CURRENCY";
    /** The business sells supplements that aren't allowed. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_SUPPLEMENTS"] = "BIZ_COMMERCE_VIOLATION_SUPPLEMENTS";
    /** The business sells tobacco. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_TOBACCO"] = "BIZ_COMMERCE_VIOLATION_TOBACCO";
    /** The business sells violent content. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT"] = "BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT";
    /** The business sells weapons. */
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_WEAPONS"] = "BIZ_COMMERCE_VIOLATION_WEAPONS";
    /** The quality of the business's messages is too low. */
    ReachoutTimelockEnforcementType["BIZ_QUALITY"] = "BIZ_QUALITY";
    /** No specific reason. Also the value when there is no restriction. */
    ReachoutTimelockEnforcementType["DEFAULT"] = "DEFAULT";
    /** Only linked devices are restricted. The phone isn't. */
    ReachoutTimelockEnforcementType["WEB_COMPANION_ONLY"] = "WEB_COMPANION_ONLY";
})(ReachoutTimelockEnforcementType || (ReachoutTimelockEnforcementType = {}));
/** How close the account is to its limit of messages in new chats. */
export var NewChatMessageCappingStatusType;
(function (NewChatMessageCappingStatusType) {
    /** No warning. */
    NewChatMessageCappingStatusType["NONE"] = "NONE";
    /** WhatsApp gave the first warning. */
    NewChatMessageCappingStatusType["FIRST_WARNING"] = "FIRST_WARNING";
    /** WhatsApp gave the second warning. */
    NewChatMessageCappingStatusType["SECOND_WARNING"] = "SECOND_WARNING";
    /** The limit is reached. New chats have to wait for the next cycle. */
    NewChatMessageCappingStatusType["CAPPED"] = "CAPPED";
})(NewChatMessageCappingStatusType || (NewChatMessageCappingStatusType = {}));
/** The status of what WhatsApp calls the `MV` upgrade, which can raise the limit. */
export var NewChatMessageCappingMVStatusType;
(function (NewChatMessageCappingMVStatusType) {
    /** The account can't get the upgrade. */
    NewChatMessageCappingMVStatusType["NOT_ELIGIBLE"] = "NOT_ELIGIBLE";
    /** The account doesn't have the upgrade. */
    NewChatMessageCappingMVStatusType["NOT_ACTIVE"] = "NOT_ACTIVE";
    /** The account has the upgrade. */
    NewChatMessageCappingMVStatusType["ACTIVE"] = "ACTIVE";
    /** The account has the upgrade, and a higher one is available. */
    NewChatMessageCappingMVStatusType["ACTIVE_UPGRADE_AVAILABLE"] = "ACTIVE_UPGRADE_AVAILABLE";
})(NewChatMessageCappingMVStatusType || (NewChatMessageCappingMVStatusType = {}));
/** Whether the account can ask WhatsApp for more messages in this cycle. WhatsApp calls it `OTE`. */
export var NewChatMessageCappingOTEStatusType;
(function (NewChatMessageCappingOTEStatusType) {
    /** The account can't ask for more. */
    NewChatMessageCappingOTEStatusType["NOT_ELIGIBLE"] = "NOT_ELIGIBLE";
    /** The account can ask for more. */
    NewChatMessageCappingOTEStatusType["ELIGIBLE"] = "ELIGIBLE";
    /** The account got more messages for this cycle. */
    NewChatMessageCappingOTEStatusType["ACTIVE_IN_CURRENT_CYCLE"] = "ACTIVE_IN_CURRENT_CYCLE";
    /** The account has used the extra messages. */
    NewChatMessageCappingOTEStatusType["EXHAUSTED"] = "EXHAUSTED";
})(NewChatMessageCappingOTEStatusType || (NewChatMessageCappingOTEStatusType = {}));
