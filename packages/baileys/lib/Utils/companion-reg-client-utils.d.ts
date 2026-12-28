import type { WABrowserDescription } from '../Types/index.js';
/** WhatsApp's number for each app that can be linked, used in QR codes and pairing codes. */
export declare enum CompanionWebClientType {
    /** Not known. */
    UNKNOWN = 0,
    /** Chrome. */
    CHROME = 1,
    /** Edge. */
    EDGE = 2,
    /** Firefox. */
    FIREFOX = 3,
    /** Internet Explorer. */
    IE = 4,
    /** Opera. */
    OPERA = 5,
    /** Safari. */
    SAFARI = 6,
    /** The desktop app, except on Windows. */
    ELECTRON = 7,
    /** The desktop app on Windows. */
    UWP = 8,
    /** Any other app. */
    OTHER_WEB_CLIENT = 9
}
/**
 * Finds WhatsApp's number for a `browser` option.
 *
 * @param browser - the option
 * @returns the number
 */
export declare const getCompanionWebClientType: ([os, browserName]: WABrowserDescription) => CompanionWebClientType;
/**
 * Like {@link getCompanionWebClientType}, but gives text, as stanzas need it.
 *
 * @param browser - the `browser` option
 * @returns the number as text
 */
export declare const getCompanionPlatformId: (browser: WABrowserDescription) => string;
/**
 * The platform fields of a pairing code request. WhatsApp answers it with bad-request when the display
 * has a custom app name, so those fall back to `Chrome` and `Mac OS`. The linked device keeps the
 * configured name, which is sent separately in the registration.
 *
 * @param browser - the `browser` option
 * @returns the number, and the name the phone shows while linking
 */
export declare const getPairingCodePlatform: (browser: WABrowserDescription) => {
    id: string;
    display: string;
};
/**
 * Builds the text of a QR code.
 *
 * @param ref - the reference WhatsApp sent
 * @param noiseKeyB64 - your public noise key, as base64
 * @param identityKeyB64 - your public identity key, as base64
 * @param advB64 - `advSecretKey` of the credentials
 * @param browser - the `browser` option
 * @returns the text to show as a QR code
 */
export declare const buildPairingQRData: (ref: string, noiseKeyB64: string, identityKeyB64: string, advB64: string, browser: WABrowserDescription) => string;
