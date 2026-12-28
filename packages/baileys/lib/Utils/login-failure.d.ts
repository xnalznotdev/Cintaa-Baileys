import type { LoginFailure } from '../Types';
import type { BinaryNode } from '../WABinary';
/**
 * Reads a `<failure>` node, which WhatsApp sends instead of `<success>` (WASmaxLoginFailureRPC). Other nodes use the
 * same numbers with another meaning: a stream error 409 is not a refused client.
 */
export declare const parseLoginFailure: ({ attrs }: BinaryNode) => LoginFailure;
