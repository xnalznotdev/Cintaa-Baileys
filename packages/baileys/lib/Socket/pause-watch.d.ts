/** Notices when the process is blocked or asleep, with one timer for all sockets, until the returned function is called */
export declare const watchPauses: () => () => void;
/** Whether a pause ended after this time. Counts one that ends right now, before its timer has run */
export declare const hasPausedSince: (date: number) => boolean;
