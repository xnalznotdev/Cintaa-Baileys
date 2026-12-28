/** WhatsApp's number for each app that can be linked, used in QR codes and pairing codes. */
export var CompanionWebClientType;
(function (CompanionWebClientType) {
    /** Not known. */
    CompanionWebClientType[CompanionWebClientType["UNKNOWN"] = 0] = "UNKNOWN";
    /** Chrome. */
    CompanionWebClientType[CompanionWebClientType["CHROME"] = 1] = "CHROME";
    /** Edge. */
    CompanionWebClientType[CompanionWebClientType["EDGE"] = 2] = "EDGE";
    /** Firefox. */
    CompanionWebClientType[CompanionWebClientType["FIREFOX"] = 3] = "FIREFOX";
    /** Internet Explorer. */
    CompanionWebClientType[CompanionWebClientType["IE"] = 4] = "IE";
    /** Opera. */
    CompanionWebClientType[CompanionWebClientType["OPERA"] = 5] = "OPERA";
    /** Safari. */
    CompanionWebClientType[CompanionWebClientType["SAFARI"] = 6] = "SAFARI";
    /** The desktop app, except on Windows. */
    CompanionWebClientType[CompanionWebClientType["ELECTRON"] = 7] = "ELECTRON";
    /** The desktop app on Windows. */
    CompanionWebClientType[CompanionWebClientType["UWP"] = 8] = "UWP";
    /** Any other app. */
    CompanionWebClientType[CompanionWebClientType["OTHER_WEB_CLIENT"] = 9] = "OTHER_WEB_CLIENT";
})(CompanionWebClientType || (CompanionWebClientType = {}));
const BROWSER_TO_COMPANION_WEB_CLIENT = {
    Chrome: CompanionWebClientType.CHROME,
    Edge: CompanionWebClientType.EDGE,
    Firefox: CompanionWebClientType.FIREFOX,
    IE: CompanionWebClientType.IE,
    Opera: CompanionWebClientType.OPERA,
    Safari: CompanionWebClientType.SAFARI
};
/**
 * Finds WhatsApp's number for a `browser` option.
 *
 * @param browser - the option
 * @returns the number
 */
export const getCompanionWebClientType = ([os, browserName]) => {
    if (browserName === 'Desktop') {
        return os === 'Windows' ? CompanionWebClientType.UWP : CompanionWebClientType.ELECTRON;
    }
    return BROWSER_TO_COMPANION_WEB_CLIENT[browserName] || CompanionWebClientType.OTHER_WEB_CLIENT;
};
/**
 * Like {@link getCompanionWebClientType}, but gives text, as stanzas need it.
 *
 * @param browser - the `browser` option
 * @returns the number as text
 */
export const getCompanionPlatformId = (browser) => {
    return getCompanionWebClientType(browser).toString();
};
/** OS names WhatsApp is known to accept in `companion_platform_display`. */
const PAIRING_CODE_OS = ['Mac OS', 'Windows', 'Ubuntu'];
/**
 * The platform fields of a pairing code request. WhatsApp answers it with bad-request when the display
 * has a custom app name, so those fall back to `Chrome` and `Mac OS`. The linked device keeps the
 * configured name, which is sent separately in the registration.
 *
 * @param browser - the `browser` option
 * @returns the number, and the name the phone shows while linking
 */
export const getPairingCodePlatform = (browser) => {
    const [os, browserName] = browser;
    // [name, 'Android', ''] is the Android companion, not a web browser
    if (browserName.toLowerCase().includes('android')) {
        return { id: getCompanionPlatformId(browser), display: `${browserName} (${os})` };
    }
    const name = browserName === 'Desktop' || Object.keys(BROWSER_TO_COMPANION_WEB_CLIENT).includes(browserName)
        ? browserName
        : 'Chrome';
    const knownOs = PAIRING_CODE_OS.includes(os) ? os : 'Mac OS';
    return { id: getCompanionPlatformId([knownOs, name, browser[2]]), display: `${name} (${knownOs})` };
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
export const buildPairingQRData = (ref, noiseKeyB64, identityKeyB64, advB64, browser) => {
    return ('https://wa.me/settings/linked_devices#' +
        [ref, noiseKeyB64, identityKeyB64, advB64, getCompanionPlatformId(browser)].join(','));
};
