import { proto } from 'protococktail';
import type { LIDMapping, StatusAudience } from '../Types/index.js';
/**
 * Builds the mark that shows viewers which list a status was shared with. `sendMessage()` does this for you when
 * you set `statusAudience`.
 *
 * @param audience - the list's name and emoji
 * @returns the value for `contextInfo.statusAudienceMetadata`
 */
export declare const getStatusAudienceMetadata: ({ name, emoji }: StatusAudience) => proto.ContextInfo.IStatusAudienceMetadata;
/**
 * Checks a status audience setting before it is saved, and removes device numbers and duplicates from its JIDs.
 * `updateStatusAudience()` does this for you.
 *
 * @param setting - the setting, which can come from stored JSON
 * @returns a clean copy
 * @throws `Boom` 400 if `mode` is missing or unknown, a list has no `listId`, or no list is selected for a list mode
 */
export declare const normalizeStatusAudienceSetting: (setting: proto.SyncActionValue.IStatusPrivacyAction) => proto.SyncActionValue.IStatusPrivacyAction;
/** Local inputs for previewing a status audience. No contacts are fetched. */
export type StatusAudienceOptions = {
    /** Confirm that the setting, address book and identity mappings are current. */
    isCurrent: boolean;
    /** Address book contacts eligible for statuses, excluding yourself. */
    contacts?: readonly string[];
    /** Required for contacts, exclusions and custom lists. */
    contactsComplete?: boolean;
    /** A current phone number to LID pair for every phone number in use. */
    mappings?: readonly LIDMapping[];
    /** Limit the result to these people. An empty list allows nobody. */
    recipients?: readonly string[];
};
/**
 * Resolves the account's latest status preference to a preview for `statusJidList`.
 * Recompute after changes. Save the original recipients separately for revocation.
 *
 * @param setting - the full statusPrivacy value from settings.update
 * @param options - current contacts, aliases and any narrower recipient list
 * @returns unique LIDs, possibly none
 * @throws `Boom` if the snapshot is stale, incomplete or ambiguous
 */
export declare const resolveStatusAudience: (setting: proto.SyncActionValue.IStatusPrivacyAction, options: StatusAudienceOptions) => string[];
