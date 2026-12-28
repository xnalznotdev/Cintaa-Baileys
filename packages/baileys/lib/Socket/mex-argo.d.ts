/**
 * Dependency-free Argo decoder for WhatsApp MEX (`<result format="argo">`) replies.
 *
 * Under an Android identity (`Browsers.android(...)`), WhatsApp answers `w:mex`
 * queries with Argo binary payloads instead of JSON.
 *
 * Wire layout:
 *   header(1 byte) [user-flags(var-bitset)]
 *   block segment* (each = label length + bytes, bound in first-use order)
 *   core segment   (label length + bytes)
 *
 * WhatsApp writes the 7 Argo header flags directly in bits 0..6 of the header
 * byte (bit 7 is a continuation marker), rather than Argo's LSB-continuation
 * VarBitSet. As a result the common `0x04` header is `OUT_OF_BAND_FIELD_ERRORS`
 * (bit 2), not `SELF_DESCRIBING` (bit 1 = `0x02`).
 */
export type MexArgoErrorLocation = {
    line: number;
    column: number;
};
export type MexArgoError = {
    message: string;
    locations: MexArgoErrorLocation[] | null;
    path: (string | number)[] | null;
    extensions: Record<string, unknown> | null;
};
export type MexArgoResult = {
    data: unknown;
    errors: MexArgoError[];
    /** whether the reply had the GraphQL `data` envelope; without it `data` is the bare decoded value */
    hasEnvelope: boolean;
};
export type WireField = {
    readonly name: string;
    readonly of: WireSchema;
    readonly omittable: boolean;
};
export type WireSchema = {
    readonly type: 'STRING';
} | {
    readonly type: 'BYTES';
} | {
    readonly type: 'BOOLEAN';
} | {
    readonly type: 'VARINT';
} | {
    readonly type: 'FLOAT64';
} | {
    readonly type: 'DESC';
} | {
    readonly type: 'ERROR';
} | {
    readonly type: 'PATH';
} | {
    readonly type: 'EXTENSIONS';
} | {
    readonly type: 'NULLABLE';
    readonly of: WireSchema;
} | {
    readonly type: 'ARRAY';
    readonly of: WireSchema;
} | {
    readonly type: 'RECORD';
    readonly fields: readonly WireField[];
} | {
    readonly type: 'BLOCK';
    readonly of: WireSchema;
    readonly key: string;
    readonly dedupe: boolean;
};
export declare function decodeMexArgo(content: Uint8Array | ArrayBuffer, queryId?: string): MexArgoResult;
export declare function decodeMexArgoWithWire(content: Uint8Array | ArrayBuffer, wire: WireSchema): MexArgoResult;
/** True when binary content cannot be JSON text but starts with a possible Argo header (bit 7 clear) */
export declare function isBinaryArgoPayload(content: unknown): boolean;
export declare const MEX_WIRE_SCHEMAS: Readonly<Record<string, WireSchema>>;
