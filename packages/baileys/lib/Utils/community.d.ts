export declare const isCommunityGroupJid: (id: unknown) => id is string;
export declare const communityOwnerUpdate: (data: Record<string, unknown>) => {
    authorPn?: string | undefined;
    author?: string | undefined;
    timestamp: number;
    id: string;
    owner: string;
} | undefined;
