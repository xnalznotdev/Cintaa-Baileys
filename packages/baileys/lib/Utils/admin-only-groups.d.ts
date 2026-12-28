import type { SignalRepositoryWithLIDStore, SocketConfig, WAMessage } from '../Types/index.js';
import type { ILogger } from './logger.js';
/**
 * Makes the check behind `dropNonAdminMessages`. It resolves to `true` only when the cached metadata shows
 * that the group is admin-only and the sender isn't an admin. With missing or incomplete metadata the message stays.
 */
export declare const makeNonAdminMessageCheck: ({ dropNonAdminMessages, cachedGroupMetadata }: Pick<SocketConfig, "dropNonAdminMessages" | "cachedGroupMetadata">, lidMapping: Pick<SignalRepositoryWithLIDStore["lidMapping"], "getLIDForPN" | "getPNForLID">, logger: ILogger) => (message: WAMessage) => Promise<boolean>;
