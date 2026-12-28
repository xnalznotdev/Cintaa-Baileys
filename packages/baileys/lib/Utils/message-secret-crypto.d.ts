/**
 * Byte-level message-secret ("addon") crypto: HKDF-SHA256 key derivation and
 * AES-256-GCM, for every `WAUseCaseSecret` addon and for Meta AI bot replies.
 *
 * The work is done by `baileys-core` (Rust, vendored from wacore) when
 * the installed bridge exports it. Older bridges (<= 0.5.5) do not, so the same
 * algorithm is kept here on `node:crypto`. Both paths are checked against the
 * shared known-answer vectors in `packages/core/test/fixtures`.
 */
/** The literal WA Web feeds into the HKDF info for each addon kind. */
export type AddonUseCase = 'Poll Vote' | 'Enc Reaction' | 'Enc Comment' | 'Event Response' | 'Event Edit' | 'Poll Edit' | 'Poll Add Option' | 'Message Edit';
/** Who wrote a message, and who wrote the addon to it. */
export type AddonJidPair = {
    /** Who wrote the message. */
    originalSender: string;
    /** Who wrote the addon. */
    addonSender: string;
};
/** Values to try when decrypting a bot's reply. */
export type BotMessageCandidate = {
    /** The message's ID. */
    msgId: string;
    /** Who the bot answered. */
    targetSender: string;
    /** The bot. */
    botJid: string;
};
/** A decrypted addon. */
export type CandidateDecryptResult = {
    /** The decrypted bytes. */
    plaintext: Uint8Array;
    /** Which of the values worked. */
    index: number;
};
/**
 * The encryption of poll votes, event answers and other addons, which use the secret of the message they belong
 * to.
 */
export interface MessageSecretCrypto {
    /**
     * Makes the key of an addon.
     *
     * @param messageSecret - the secret of the message
     * @param stanzaId - the message's ID
     * @param originalSender - who wrote the message
     * @param addonSender - who wrote the addon
     * @param useCase - what kind of addon it is
     * @returns the key
     */
    deriveAddonKey(messageSecret: Uint8Array, stanzaId: string, originalSender: string, addonSender: string, useCase: AddonUseCase): Uint8Array;
    /**
     * Encrypts an addon.
     *
     * @param plaintext - the addon as a protobuf
     * @param messageSecret - the secret of the message
     * @param iv - 12 random bytes
     * @param stanzaId - the message's ID
     * @param pair - who wrote the message and the addon
     * @param useCase - what kind of addon it is
     * @returns the encrypted bytes
     */
    encryptAddon(plaintext: Uint8Array, messageSecret: Uint8Array, iv: Uint8Array, stanzaId: string, pair: AddonJidPair, useCase: AddonUseCase): Uint8Array;
    /** Tries each pair in order, returns the first that authenticates; throws if none does. */
    decryptAddon(encPayload: Uint8Array, iv: Uint8Array, messageSecret: Uint8Array, stanzaId: string, candidates: AddonJidPair[], useCase: AddonUseCase): CandidateDecryptResult;
    /**
     * Makes the key of a bot's reply.
     *
     * @param messageSecret - the secret of the message it answers
     * @param candidate - the message, who wrote it, and the bot
     * @returns the key
     */
    deriveBotMessageKey(messageSecret: Uint8Array, candidate: BotMessageCandidate): Uint8Array;
    /**
     * Encrypts a message the way bots encrypt their replies.
     *
     * @param plaintext - the reply as a protobuf
     * @param messageSecret - the secret of the message it answers
     * @param iv - 12 random bytes
     * @param candidate - the message, who wrote it, and the bot
     * @returns the encrypted bytes
     */
    encryptBotMessage(plaintext: Uint8Array, messageSecret: Uint8Array, iv: Uint8Array, candidate: BotMessageCandidate): Uint8Array;
    /** Tries each candidate in order, returns the first that authenticates; throws if none does. */
    decryptBotMessage(encPayload: Uint8Array, iv: Uint8Array, messageSecret: Uint8Array, candidates: BotMessageCandidate[]): CandidateDecryptResult;
}
/** Pure node:crypto implementation, used when the bridge lacks the WASM functions */
export declare const nodeMessageSecretCrypto: MessageSecretCrypto;
/** The Rust implementation, or undefined when the installed bridge predates it */
export declare const wasmMessageSecretCrypto: MessageSecretCrypto | undefined;
/**
 * The implementation in use: the one in Rust, or the one for Node.js if the installed `baileys-core` doesn't have
 * it.
 */
export declare const messageSecretCrypto: MessageSecretCrypto;
