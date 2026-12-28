import type { BrowsersMap } from '../Types/index.js';
/** Ready-made values for the `browser` option: how your bot appears in the phone's list of linked devices. */
export declare const Browsers: BrowsersMap;
/**
 * Gives WhatsApp's number for a browser.
 *
 * @param browser - its name, such as `'Chrome'`
 * @returns the number as text. An unknown name gives Chrome's
 */
export declare const getPlatformId: (browser: string) => string;
