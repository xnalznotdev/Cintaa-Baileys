import { proto } from 'protococktail';
import type { SocketConfig } from '../Types/index.js';
/** The status codes that mean you were logged out or blocked. */
export declare const UNAUTHORIZED_CODES: number[];
/** The website the connection says it comes from. */
export declare const DEFAULT_ORIGIN = "https://web.whatsapp.com";
/** The start of links to video calls. */
export declare const CALL_VIDEO_PREFIX = "https://call.whatsapp.com/video/";
/** The start of links to voice calls. */
export declare const CALL_AUDIO_PREFIX = "https://call.whatsapp.com/voice/";
/**
 * The start of the names of WebSocket events for stanzas. See the {@link
 * https://baileys.wiki/advanced/custom-functionality | guide}.
 */
export declare const DEF_CALLBACK_PREFIX = "CB:";
/** The start of the names of WebSocket events for answers. */
export declare const DEF_TAG_PREFIX = "TAG:";
/** The old event for whether the phone is online. */
export declare const PHONE_CONNECTION_CB = "CB:Pong";
/** Put in front of what the phone signs for a linked device. */
export declare const WA_ADV_ACCOUNT_SIG_PREFIX: Buffer<ArrayBuffer>;
/** Put in front of what a linked device signs. */
export declare const WA_ADV_DEVICE_SIG_PREFIX: Buffer<ArrayBuffer>;
/** Like {@link WA_ADV_ACCOUNT_SIG_PREFIX}, for businesses hosted by Meta. */
export declare const WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX: Buffer<ArrayBuffer>;
/** Like {@link WA_ADV_DEVICE_SIG_PREFIX}, for businesses hosted by Meta. */
export declare const WA_ADV_HOSTED_DEVICE_SIG_PREFIX: Buffer<ArrayBuffer>;
/** The usual timer of disappearing messages: 7 days, in seconds. */
export declare const WA_DEFAULT_EPHEMERAL: number;
/** Status messages older than 24 hours are considered expired */
export declare const STATUS_EXPIRY_SECONDS: number;
/** WA Web enforces a 14-day maximum age for placeholder resend requests */
export declare const PLACEHOLDER_MAX_AGE_SECONDS: number;
/** The encryption of the connection, in the words of the Noise protocol. */
export declare const NOISE_MODE = "Noise_XX_25519_AESGCM_SHA256\0\0\0\0";
/** WABinary dictionary version (WAWapDict), from protococktail. */
export declare const DICT_VERSION: 3;
/** The byte that marks a Curve25519 key. */
export declare const KEY_BUNDLE_TYPE: Buffer<ArrayBuffer>;
/** The first bytes of every connection: `WA`, and the versions of the protocol and its dictionary. */
export declare const NOISE_WA_HEADER: Buffer<ArrayBuffer>;
/**
 * Finds `https` links in text. From
 * https://stackoverflow.com/questions/3809401/what-is-a-good-regular-expression-to-match-a-url
 */
export declare const URL_REGEX: RegExp;
/** The certificate that proves a server is WhatsApp's. */
export declare const WA_CERT_DETAILS: {
    SERIAL: number;
    ISSUER: string;
    PUBLIC_KEY: Buffer<ArrayBuffer>;
};
/** The kinds of chat history Baileys can read. */
export declare const PROCESSABLE_HISTORY_TYPES: proto.HistorySync.HistorySyncType[];
/** How long the built-in caches keep things, in seconds. */
export declare const DEFAULT_CACHE_TTLS: {
    SIGNAL_STORE: number;
    MSG_RETRY: number;
    CALL_OFFER: number;
    USER_DEVICES: number;
};
/** The value of each socket option you don't set. */
export declare const DEFAULT_CONNECTION_CONFIG: SocketConfig;
/** Where each kind of file is on WhatsApp's servers. */
export declare const MEDIA_PATH_MAP: {
    [T in MediaType]?: string;
};
/** The name of each kind of file, used to make its keys. */
export declare const MEDIA_HKDF_KEY_MAPPING: {
    audio: string;
    document: string;
    gif: string;
    image: string;
    ppic: string;
    product: string;
    ptt: string;
    sticker: string;
    video: string;
    'thumbnail-document': string;
    'thumbnail-image': string;
    'thumbnail-video': string;
    'thumbnail-link': string;
    'md-msg-hist': string;
    'md-app-state': string;
    'product-catalog-image': string;
    'payment-bg-image': string;
    ptv: string;
    'biz-cover-photo': string;
    /** group message history bundle; its HKDF info is this exact string, see MEDIA_HKDF_INFO_OVERRIDES */
    'group-history': string;
    /** WA Web: WAWebCryptoMediaTypeInfo, "WhatsApp Sticker Pack Keys" */
    'sticker-pack': string;
    /** encrypted with the pack's media key; WA Web: "WhatsApp Sticker Pack Thumbnail Keys" */
    'thumbnail-sticker-pack': string;
    /** The picture of a chat theme. Android: "WhatsApp Chat Wallpaper Keys" */
    'chat-wallpaper-image': string;
};
/**
 * Media types whose HKDF info is not of the form `WhatsApp <name> Keys`.
 * WA Web: WAWebCryptoMediaTypeInfo returns "Group History" for MEDIA_TYPES.GROUP_HISTORY.
 */
export declare const MEDIA_HKDF_INFO_OVERRIDES: {
    [T in keyof typeof MEDIA_HKDF_KEY_MAPPING]?: string;
};
/** A kind of file, for uploads and downloads. */
export type MediaType = keyof typeof MEDIA_HKDF_KEY_MAPPING;
/** Every kind of file that can be uploaded. */
export declare const MEDIA_KEYS: MediaType[];
/** 120s timeout for history sync stall detection, same as WA Web's handleChunkProgress / restartPausedTimer (g = 120) */
export declare const HISTORY_SYNC_PAUSED_TIMEOUT_MS = 120000;
/** Upload more pre-keys when WhatsApp has fewer than this. */
export declare const MIN_PREKEY_COUNT = 5;
/** How many stanzas each `offline_batch` request asks for during the offline catch-up */
export declare const OFFLINE_BATCH_SIZE = 100;
/** How long to wait after the last offline stanza before asking for the next batch, in milliseconds. Same as WhatsApp Web. */
export declare const OFFLINE_BATCH_DEBOUNCE_MS = 100;
/** How many pre-keys to upload the first time. */
export declare const INITIAL_PREKEY_COUNT = 812;
/** How long uploading pre-keys may take, in milliseconds. */
export declare const UPLOAD_TIMEOUT = 30000;
/** Lengths of time in milliseconds. */
export declare const TimeMs: {
    Minute: number;
    Hour: number;
    Day: number;
    Week: number;
};
