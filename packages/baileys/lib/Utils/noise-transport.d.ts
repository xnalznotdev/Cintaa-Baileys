/**
 * Whether Node encrypts and decrypts the frames after the handshake. Otherwise the core does it in WASM, as when Node was
 * built without AES-GCM or when `BAILEYS_CORE_NOISE_BACKEND` is `wasm`.
 */
export declare const shouldUseNodeNoiseTransport: () => boolean;
/**
 * Reads what a caller without types passes, as the core does: each element is one byte. An empty array is copied too,
 * because `set` throws when its memory was transferred away.
 */
export declare const asBytes: (data: ArrayLike<number>) => Uint8Array;
/**
 * Splits the received bytes into frames: 3 bytes with the length, then the frame.
 *
 * A frame that arrives in one chunk is handed out as a view of that chunk. Only a frame that is split over chunks is
 * copied, once, into a buffer of its own. So nothing it hands out is written to again, a chunk with many frames is never
 * moved, and a connection that waits for its next frame holds no buffer.
 */
export declare class FrameCodec {
    private chunk;
    private offset;
    /** whether the caller can no longer change the bytes in `chunk` and `later` */
    private isDetached;
    /** chunks that arrived before the frames of the ones before them were read */
    private readonly later;
    /** how many bytes of the split frame are there, its 3 length bytes included */
    private splitBytes;
    private splitLength;
    private split;
    feed(data: Uint8Array): void;
    /** Copies what is not read yet, so that the caller can use the memory of its chunks again. */
    detach(): void;
    /** Goes on to the next chunk when this one is read. Returns `false` when there is none. */
    private hasBytes;
    nextFrame(): Uint8Array | undefined;
    private readSplitFrame;
}
/**
 * Encrypts and decrypts the frames after the handshake with AES-256-GCM of `node:crypto`. Each direction numbers its
 * frames from 0, and the number is the nonce, so none may be used twice.
 */
export declare class NodeNoiseTransport {
    private readonly writeKey;
    private readonly readKey;
    private readonly writeNonce;
    private readonly readNonce;
    private writeCounter;
    private readCounter;
    private introHeader;
    /** `introHeader` goes in front of the first frame. */
    constructor(writeKey: Uint8Array, readKey: Uint8Array, introHeader?: Uint8Array);
    encrypt(data: Uint8Array): Buffer<ArrayBuffer>;
    /** Encrypts `data` and leaves `prefixLength` bytes in front of it for the caller to write. */
    private seal;
    decrypt(data: Uint8Array): Buffer;
    encodeFrame(data: Uint8Array): Buffer<ArrayBuffer>;
}
