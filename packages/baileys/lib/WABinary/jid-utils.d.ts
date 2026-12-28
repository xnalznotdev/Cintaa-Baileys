/** WhatsApp's server, which most requests are sent to. */
export declare const S_WHATSAPP_NET = "@s.whatsapp.net";
/** WhatsApp's own business account. */
export declare const OFFICIAL_BIZ_JID = "16505361212@c.us";
/** The old address of the server. */
export declare const SERVER_JID = "server@c.us";
/** The chat where WhatsApp posts its own announcements. */
export declare const PSA_WID = "0@c.us";
/** The chat that statuses are sent to and come from. */
export declare const STORIES_JID = "status@broadcast";
/** Meta AI, by phone number. */
export declare const META_AI_JID = "13135550002@c.us";
/** Meta AI, by bot ID. */
export declare const META_AI_BOT_JID = "867051314767696@bot";
/**
 * The part of a JID after the `@`. It tells what the JID is: `s.whatsapp.net` and `lid` are people, `g.us` groups,
 * `newsletter` channels.
 */
export type JidServer = 'c.us' | 'g.us' | 'broadcast' | 's.whatsapp.net' | 'call' | 'lid' | 'newsletter' | 'bot' | 'hosted' | 'hosted.lid';
/** What kind of address a device has, as a number in the binary format. */
export declare enum WAJIDDomains {
    /** A phone number. */
    WHATSAPP = 0,
    /** A LID. */
    LID = 1,
    /** A phone number of a business hosted by Meta. */
    HOSTED = 128,
    /** A LID of a business hosted by Meta. */
    HOSTED_LID = 129
}
/** Whose device it is. */
export type JidWithDevice = {
    /** The part of the JID before the `@`, without the device. */
    user: string;
    /** The device's number. The phone is `0` or missing. */
    device?: number;
};
/** A JID in parts. See {@link jidDecode}. */
export type FullJid = JidWithDevice & {
    /** The part after the `@`. */
    server: JidServer;
    /** What kind of address it is. See {@link WAJIDDomains}. */
    domainType?: number;
};
/**
 * Finds the server that goes with a kind of address.
 *
 * @param initialServer - the server to use for a phone number
 * @param domainType - the kind of address
 * @returns the server
 */
export declare const getServerFromDomainType: (initialServer: string, domainType?: WAJIDDomains) => JidServer;
/**
 * Puts a JID together.
 *
 * @param user - the phone number, LID or group ID
 * @param server - what kind of JID it is
 * @param device - the device's number
 * @param agent - the kind of address, in the old format
 * @returns the JID, for example `15551234567@s.whatsapp.net`
 */
export declare const jidEncode: (user: string | number | null, server: JidServer, device?: number, agent?: number) => string;
/**
 * Takes a JID apart.
 *
 * @param jid - the JID
 * @returns its parts, or `undefined` if it isn't a JID
 */
export declare const jidDecode: (jid: string | undefined) => FullJid | undefined;
/**
 * Tells whether two JIDs are the same user, on any device. It compares the part before the `@` only, so it doesn't know
 * that a phone number and a LID belong to the same person.
 *
 * @param jid1 - one JID
 * @param jid2 - the other JID
 * @returns whether the part before the `@` is the same
 */
export declare const areJidsSameUser: (jid1: string | undefined, jid2: string | undefined) => boolean;
/**
 * Tells whether a JID is a bot, such as Meta AI.
 *
 * @param jid - the JID
 * @returns whether it ends in `@bot`
 */
export declare const isJidMetaAI: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is a person by phone number.
 *
 * @param jid - the JID
 * @returns whether it ends in `@s.whatsapp.net`
 */
export declare const isPnUser: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is a person by LID, the ID that hides the phone number.
 *
 * @param jid - the JID
 * @returns whether it ends in `@lid`
 */
export declare const isLidUser: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is a broadcast list or the status chat.
 *
 * @param jid - the JID
 * @returns whether it ends in `@broadcast`
 */
export declare const isJidBroadcast: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is a group or community.
 *
 * @param jid - the JID
 * @returns whether it ends in `@g.us`
 */
export declare const isJidGroup: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is the status chat.
 *
 * @param jid - the JID
 * @returns whether it is `status@broadcast`
 */
export declare const isJidStatusBroadcast: (jid: string) => jid is "status@broadcast";
/**
 * Tells whether a JID is a channel.
 *
 * @param jid - the JID
 * @returns whether it ends in `@newsletter`
 */
export declare const isJidNewsletter: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is a business hosted by Meta, by phone number.
 *
 * @param jid - the JID
 * @returns whether it ends in `@hosted`
 */
export declare const isHostedPnUser: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is a business hosted by Meta, by LID.
 *
 * @param jid - the JID
 * @returns whether it ends in `@hosted.lid`
 */
export declare const isHostedLidUser: (jid: string | undefined) => boolean | undefined;
/**
 * Tells whether a JID is one of the phone numbers WhatsApp uses for bots.
 *
 * @param jid - the JID, ending in `@c.us`
 * @returns whether it is
 */
export declare const isJidBot: (jid: string | undefined) => boolean | "" | undefined;
/**
 * Removes the device from a JID, and turns `@c.us` into `@s.whatsapp.net`.
 *
 * @param jid - the JID
 * @returns the JID, or an empty string if it isn't one
 */
export declare const jidNormalizedUser: (jid: string | undefined) => string;
/**
 * Puts the device of one JID on another.
 *
 * @param fromJid - the JID with the device
 * @param toJid - the JID to put it on
 * @returns the second JID, with the device of the first
 */
export declare const transferDevice: (fromJid: string, toJid: string) => string;
