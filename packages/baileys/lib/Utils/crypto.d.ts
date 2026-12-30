import type { KeyPair } from '../Types/index.js';
export { md5, hkdf } from 'baileys-core';
/**
 * Puts the version byte in front of a public key, which Signal needs.
 *
 * @param pubKey - the key, with or without it
 * @returns the key with the version byte
 */
export declare const generateSignalPubKey: (pubKey: Uint8Array | Buffer) => Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike>;
/** Curve25519: makes key pairs and shared keys, and signs and checks data. */
export declare const Curve: {
    generateKeyPair: () => KeyPair;
    sharedKey: (privateKey: Uint8Array, publicKey: Uint8Array) => Buffer<ArrayBuffer>;
    sign: (privateKey: Uint8Array, buf: Uint8Array) => Buffer<ArrayBuffer>;
    verify: (pubKey: Uint8Array, message: Uint8Array, signature: Uint8Array) => boolean;
};
/**
 * Makes a key pair and signs its public key.
 *
 * @param identityKeyPair - the key that signs
 * @param keyId - the ID of the new key
 * @returns the signed key pair
 */
export declare const signedKeyPair: (identityKeyPair: KeyPair, keyId: number) => {
    keyPair: KeyPair;
    signature: Buffer<ArrayBuffer>;
    keyId: number;
};
/**
 * Encrypts with AES-256-GCM.
 *
 * @param plaintext - the data
 * @param key - the 32-byte key
 * @param iv - the initialization vector
 * @param additionalData - data that is checked but not encrypted
 * @returns the encrypted data, followed by the authentication tag
 */
export declare function aesEncryptGCM(plaintext: Uint8Array, key: Uint8Array, iv: Uint8Array, additionalData: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Decrypts AES-256-GCM.
 *
 * @param ciphertext - the encrypted data, followed by the authentication tag
 * @param key - the 32-byte key
 * @param iv - the initialization vector
 * @param additionalData - the data that was checked but not encrypted
 * @returns the data
 * @throws `Error` if the data was changed or the key is wrong
 */
export declare function aesDecryptGCM(ciphertext: Uint8Array, key: Uint8Array, iv: Uint8Array, additionalData: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Encrypts with AES-256-CTR.
 *
 * @param plaintext - the data
 * @param key - the 32-byte key
 * @param iv - the initialization vector
 * @returns the encrypted data
 */
export declare function aesEncryptCTR(plaintext: Uint8Array, key: Uint8Array, iv: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Decrypts AES-256-CTR.
 *
 * @param ciphertext - the encrypted data
 * @param key - the 32-byte key
 * @param iv - the initialization vector
 * @returns the data
 */
export declare function aesDecryptCTR(ciphertext: Uint8Array, key: Uint8Array, iv: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Decrypts AES-256-CBC with the initialization vector in front of the data.
 *
 * @param buffer - the initialization vector and the encrypted data
 * @param key - the 32-byte key
 * @returns the data
 */
export declare function aesDecrypt(buffer: Uint8Array, key: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Decrypts AES-256-CBC.
 *
 * @param buffer - the encrypted data
 * @param key - the 32-byte key
 * @param IV - the initialization vector
 * @returns the data
 */
export declare function aesDecryptWithIV(buffer: Uint8Array, key: Uint8Array, IV: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Encrypts with AES-256-CBC and a random initialization vector.
 *
 * @param buffer - the data
 * @param key - the 32-byte key
 * @returns the initialization vector and the encrypted data
 */
export declare function aesEncrypt(buffer: Uint8Array, key: Uint8Array): Buffer<ArrayBuffer>;
/**
 * Encrypts with AES-256-CBC.
 *
 * @param buffer - the data
 * @param key - the 32-byte key
 * @param IV - the initialization vector
 * @returns the encrypted data, without the initialization vector
 */
export declare function aesEncrypWithIV(buffer: Buffer, key: Buffer, IV: Buffer): Buffer<ArrayBuffer>;
/**
 * Signs data with HMAC.
 *
 * @param buffer - the data
 * @param key - the key
 * @param variant - the hash to use
 * @returns the signature
 */
export declare function hmacSign(buffer: Buffer | Uint8Array, key: Buffer | Uint8Array, variant?: 'sha256' | 'sha512'): NonSharedBuffer;
/**
 * Hashes data with SHA-256.
 *
 * @param buffer - the data
 * @returns the hash
 */
export declare function sha256(buffer: Buffer): NonSharedBuffer;
/**
 * Turns a pairing code into an encryption key.
 *
 * @param pairingCode - the code
 * @param salt - the salt sent with it
 * @returns the 32-byte key
 */
export declare function derivePairingCodeKey(pairingCode: string, salt: Buffer): Promise<Buffer>;
