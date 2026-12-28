import { proto } from 'protococktail';
import type { AuthenticationCreds, SignalCreds, SocketConfig } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
/**
 * Builds what is sent to log in with a linked phone.
 *
 * @param userJid - your own JID
 * @param config - the socket's config
 * @returns the login data
 */
export declare const generateLoginNode: (userJid: string, config: SocketConfig) => proto.IClientPayload;
/**
 * Builds what is sent to connect before a phone is linked.
 *
 * @param creds - your credentials
 * @param config - the socket's config
 * @returns the registration data
 */
export declare const generateRegistrationNode: ({ registrationId, signedPreKey, signedIdentityKey }: SignalCreds, config: SocketConfig) => proto.ClientPayload;
/**
 * Checks the phone's answer after linking, and signs it.
 *
 * @param stanza - the `pair-success` stanza
 * @param creds - your credentials
 * @returns the change to save in the credentials, and the stanza to answer with
 * @throws `Boom` if a signature is wrong or something is missing
 */
export declare const configureSuccessfulPairing: (stanza: BinaryNode, { advSecretKey, signedIdentityKey, signalIdentities }: Pick<AuthenticationCreds, "advSecretKey" | "signedIdentityKey" | "signalIdentities">) => {
    creds: Partial<AuthenticationCreds>;
    reply: BinaryNode;
};
/**
 * Encodes the identity of your linked device, which contacts use to check it.
 *
 * @param account - `account` of the credentials
 * @param includeSignatureKey - include the phone's public key
 * @returns the bytes
 */
export declare const encodeSignedDeviceIdentity: (account: proto.IADVSignedDeviceIdentity, includeSignatureKey: boolean) => Uint8Array<ArrayBufferLike>;
