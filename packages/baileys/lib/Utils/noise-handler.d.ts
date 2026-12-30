import { proto } from 'protococktail';
import type { KeyPair, NoiseCertificateRoot } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
/**
 * Kept for people who used it in tests.
 *
 * @param counter - the message counter
 * @returns the initialization vector
 */
export declare const __testOnly_ivForCounter: (counter: number) => Uint8Array;
/**
 * Verifies the certificate chain the server sends in its Noise hello, the same way
 * WhatsApp Web does (WAVerifyChainCertificateWA6):
 * - the intermediate is issued (issuer serial) and signed by the pinned WhatsApp root,
 * - the leaf is issued (issuer serial) and signed by the intermediate,
 * - the leaf key is the server static key from this handshake.
 * Without the last check a valid chain could be replayed next to any other static key.
 * Throws a Boom with status 400 when any check fails.
 *
 * @param certChain - the certificates, as WhatsApp sent them
 * @param serverStaticKey - the server's key in this handshake
 * @param root - the root to trust; WhatsApp's by default
 * @throws `Boom` 400 if a check fails
 */
export declare const verifyNoiseCertificateChain: (certChain: Uint8Array, serverStaticKey: Uint8Array, root?: NoiseCertificateRoot) => void;
type OnNoiseFrame = (frame: Uint8Array | BinaryNode) => void;
/**
 * Makes the encryption of the connection to WhatsApp.
 *
 * @param options - your key, the header, and the logger
 * @returns functions for the handshake, and to encrypt and decrypt frames
 */
export declare const makeNoiseHandler: ({ keyPair: { private: privateKey, public: publicKey }, NOISE_HEADER, logger, routingInfo, certificateRoot }: {
    keyPair: KeyPair;
    NOISE_HEADER: Uint8Array;
    logger: ILogger;
    routingInfo?: Buffer | undefined;
    /** overrides WhatsApp's root for the server certificate check; only for test servers */
    certificateRoot?: NoiseCertificateRoot;
}) => {
    encrypt: (data: Uint8Array) => Uint8Array;
    decrypt: (data: Uint8Array) => Uint8Array;
    authenticate: (data: Uint8Array) => void;
    mixIntoKey: (data: Uint8Array) => void;
    finishInit: () => Promise<void>;
    processHandshake: ({ serverHello }: proto.HandshakeMessage, noiseKey: KeyPair) => Uint8Array<ArrayBufferLike>;
    encodeFrame: (data: Buffer | Uint8Array) => Buffer<ArrayBuffer>;
    /**
     * @param onFrame - Callback with the signature `(frame: Uint8Array | BinaryNode) => void`.
     * It receives raw bytes during the handshake and a decoded {@link BinaryNode} in transport mode.
     */
    decodeFrame: (data: Buffer | Uint8Array, onFrame: OnNoiseFrame) => Promise<void>;
};
export {};
