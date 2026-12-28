import { Boom } from '@hapi/boom';
import type { Agent } from 'https';
import { proto } from 'protococktail';
import { Readable, Transform } from 'stream';
import { URL } from 'url';
import { type MediaType } from '../Defaults/index.js';
import type { DownloadableMessage, MediaConnInfo, MediaDecryptionKeyInfo, SocketConfig, WAMediaUpload, WAMediaUploadFunction, WAMessageContent, WAMessageKey } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
/**
 * Gives the text WhatsApp uses to make a file's keys.
 *
 * @param type - the kind of media
 * @returns the text, for example `'WhatsApp Image Keys'`
 */
export declare const hkdfInfoKey: (type: MediaType) => string;
/**
 * Saves a file to a temporary folder without encrypting it, as channels need.
 *
 * @param media - the file
 * @param mediaType - the kind of media
 * @param logger - gets debug messages
 * @returns the path, hash and size. Delete the file when you are done
 */
export declare const getRawMediaUploadData: (media: WAMediaUpload, mediaType: MediaType, logger?: ILogger) => Promise<{
    filePath: string;
    fileSha256: NonSharedBuffer;
    fileLength: number;
}>;
/**
 * Makes the keys that encrypt a file from its `mediaKey`.
 *
 * @param buffer - the media key, as bytes or base64
 * @param mediaType - the kind of media
 * @returns the keys
 * @throws `Boom` if there is no media key
 */
export declare function getMediaKeys(buffer: Uint8Array | string | null | undefined, mediaType: MediaType): Promise<MediaDecryptionKeyInfo>;
/**
 * Tells whether a WebP image moves. Checks it like WhatsApp Web (`WAWebWebp.isAnimatedWebp`).
 *
 * @param buffer - the start of the image
 * @returns whether it is an animated WebP
 */
export declare const isAnimatedWebp: (buffer: Buffer) => boolean;
/**
 * Tells whether a WebP file moves. Reads only its start.
 *
 * @param filePath - the file
 * @returns whether it is an animated WebP
 */
export declare const isAnimatedWebpFile: (filePath: string) => Promise<boolean>;
/**
 * Makes a small JPEG of an image. Needs `sharp` or `jimp`.
 *
 * @param bufferOrFilePath - the image
 * @param width - its new width, in pixels
 * @returns the JPEG, and the size of the original
 */
export declare const extractImageThumb: (bufferOrFilePath: Readable | Buffer | string, width?: number) => Promise<{
    buffer: any;
    original: {
        width: any;
        height: any;
    };
}>;
/**
 * Makes base64 safe to use in a link.
 *
 * @param b64 - the base64
 * @returns the text for the link
 */
export declare const encodeBase64EncodedStringForUpload: (b64: string) => string;
/**
 * Cuts and scales an image for a profile picture. Needs `sharp` or `jimp`.
 *
 * @param mediaUpload - the image
 * @param dimensions - the new size; 640×640 by default
 * @returns the JPEG
 */
export declare const generateProfilePicture: (mediaUpload: WAMediaUpload, dimensions?: {
    width: number;
    height: number;
}) => Promise<{
    img: Buffer<ArrayBufferLike>;
}>;
/**
 * Gives the SHA-256 hash of a message's file.
 *
 * @param message - the content
 * @returns the hash as base64, or `undefined` if there is none
 */
export declare const mediaMessageSHA256B64: (message: WAMessageContent) => string | null | undefined;
/**
 * Tells what kind of audio a file is, from its first bytes.
 *
 * @param filePath - the file, or its content
 * @returns the MIME type, or `undefined` if WhatsApp doesn't take it as audio
 */
export declare const getAudioMimetype: (filePath: string | Buffer) => Promise<string | undefined>;
/**
 * Reads the duration in seconds of an Ogg (Opus, Vorbis, FLAC, Speex), MP4/M4A, MP3, AAC (ADTS), WAV, AMR or FLAC file
 * from its headers, without decoding it. A file path is read in place, only the parts that are needed;
 * a stream is buffered, and if it runs past 64 MiB it is not read further and the result is undefined.
 * Returns undefined for other formats & files whose duration can't be read.
 *
 * @param buffer - the audio: its bytes, its path or a stream
 * @returns the seconds, or `undefined`
 */
export declare function getAudioDuration(buffer: Buffer | string | Readable): Promise<number | undefined>;
/**
 * Makes the waveform that voice notes show. Needs `audio-decode`.
 * Based on https://github.com/wppconnect-team/wa-js/blob/main/src/chat/functions/prepareAudioWaveform.ts
 *
 * @param buffer - the audio: its bytes, its path or a stream
 * @param logger - gets a debug message when it fails
 * @returns 64 values from 0 to 100, or `undefined` if it failed
 */
export declare function getAudioWaveform(buffer: Buffer | string | Readable, logger?: ILogger): Promise<Uint8Array<ArrayBuffer> | undefined>;
/**
 * Turns bytes into a stream.
 *
 * @param buffer - the bytes
 * @returns the stream
 */
export declare const toReadable: (buffer: Buffer) => Readable;
/**
 * Reads a stream to the end.
 *
 * @param stream - the stream
 * @returns all of its bytes
 */
export declare const toBuffer: (stream: Readable) => Promise<Buffer<ArrayBuffer>>;
/**
 * Opens a file to send as a stream.
 *
 * @param item - its bytes, its path or link, or a stream
 * @param opts - options for the request. `maxContentLength` isn't checked here
 * @returns the stream, and where it comes from in `type`
 */
export declare const getStream: (item: WAMediaUpload, opts?: RequestInit & {
    maxContentLength?: number;
}) => Promise<{
    readonly stream: Readable;
    readonly type: "buffer";
} | {
    readonly stream: Readable;
    readonly type: "readable";
} | {
    readonly stream: Readable;
    readonly type: "remote";
} | {
    readonly stream: import("fs").ReadStream;
    readonly type: "file";
}>;
/**
 * Makes the small image that shows before an image or video is downloaded. Videos need `ffmpeg`, images `sharp` or
 * `jimp`.
 *
 * @param file - the path of the image or video
 * @param mediaType - which of them it is
 * @param options - a logger
 * @returns the JPEG as base64, and the size of the original image. For a video that failed, without a thumbnail
 * @throws if the image can't be read
 */
export declare function generateThumbnail(file: string, mediaType: 'video' | 'image', options: {
    logger?: ILogger;
}): Promise<{
    thumbnail: string | undefined;
    originalImageDimensions: {
        width: number;
        height: number;
    } | undefined;
}>;
/**
 * Reads the duration & display size of an MP4/MOV video from its `moov` box,
 * without loading the file into memory or needing ffmpeg.
 * Returns undefined if the file is not an MP4/MOV or carries neither value.
 *
 * @param filePath - the video, or its content
 * @returns the seconds, width and height, or `undefined`
 */
export declare function getVideoMetadata(filePath: string | Buffer): Promise<{
    seconds?: number;
    width?: number;
    height?: number;
} | undefined>;
/**
 * Downloads a link as a stream.
 *
 * @param url - the link
 * @param options - options for the request. `maxContentLength` isn't checked here
 * @returns the stream
 * @throws `Boom` with the status code if the server answers with an error
 */
export declare const getHttpStream: (url: string | URL, options?: RequestInit & {
    isStream?: true;
    /** Node http/https Agent (e.g. SocksProxyAgent). Uses node:http(s) since native fetch only accepts undici dispatchers. */
    agent?: Agent;
    /** when set, redirects are followed only to URLs this accepts; others throw */
    isAllowedRedirect?: (url: URL) => boolean;
    /** throw unless the server answers with only the bytes the `Range` header asks for */
    requirePartial?: boolean;
}) => Promise<Readable>;
type EncryptedStreamOptions = {
    saveOriginalFileIfRequired?: boolean;
    logger?: ILogger;
    opts?: RequestInit;
    /** encrypt with this key instead of a new random one, e.g. for a thumbnail that shares its message's key */
    mediaKey?: Buffer<ArrayBuffer>;
    /** nobody else can change the Buffer in `media`, so no copy of it is needed */
    isPrivateCopy?: boolean;
};
/**
 * Encrypts a file and saves the result to a temporary folder.
 *
 * @param media - the file
 * @param mediaType - the kind of media
 * @param options - a logger, a media key to use, and whether to keep the original file
 * @returns the path of the encrypted file, its keys, hashes and size. Delete the file when you are done
 */
export declare const encryptedStream: (media: WAMediaUpload, mediaType: MediaType, { logger, saveOriginalFileIfRequired, opts, mediaKey: givenMediaKey, isPrivateCopy }?: EncryptedStreamOptions) => Promise<{
    mediaKey: Buffer<ArrayBuffer>;
    originalFilePath: string | undefined;
    encFilePath: string;
    mac: Buffer<ArrayBuffer>;
    fileEncSha256: NonSharedBuffer;
    fileSha256: NonSharedBuffer;
    fileLength: number;
    streamingSidecar: Buffer<ArrayBuffer> | undefined;
    firstFrameSidecar: Buffer<ArrayBufferLike> | undefined;
    firstFrameLength: number | undefined;
    scansSidecar: Buffer<ArrayBufferLike> | undefined;
    scanLengths: number[] | undefined;
}>;
/** The server files are downloaded from. */
export declare const DEF_MEDIA_HOST = "mmg.whatsapp.net";
/** How to download a file. */
export type MediaDownloadOptions = {
    /** The first byte to download. */
    startByte?: number;
    /** Where to stop. */
    endByte?: number;
    /** Options for the request. */
    options?: RequestInit;
    /** Optional Node http/https Agent (e.g. SocksProxyAgent) for downloading media. */
    agent?: Agent;
    /** Optional media host override; falls back to DEF_MEDIA_HOST when not provided. */
    host?: string;
    /**
     * Download media without a `mediaKey` as it is. Only channel media is stored unencrypted, so
     * don't set this for anything else. `downloadMediaMessage` ignores it and goes by the message's chat.
     */
    allowUnencrypted?: boolean;
};
/**
 * Makes the full link of a file.
 *
 * @param directPath - `directPath` of the media
 * @param host - the server
 * @returns the link
 */
export declare const getUrlFromDirectPath: (directPath: string, host?: string) => string;
/**
 * Tells whether a server belongs to WhatsApp, so files may be downloaded from it.
 *
 * @param host - the server's name
 * @returns whether it is WhatsApp's
 */
export declare const isWhatsAppMediaHost: (host: string) => boolean;
/**
 * Downloads and decrypts a file from its keys.
 *
 * @param content - the media, for example `imageMessage` of a message
 * @param type - the kind of media
 * @param opts - which part to download, and how
 * @returns the file as a stream
 * @throws `Boom` if there is no media key or link
 * @see https://baileys.wiki/messaging/media-messages
 */
export declare const downloadContentFromMessage: ({ mediaKey, directPath, url, fileSha256 }: DownloadableMessage, type: MediaType, opts?: MediaDownloadOptions) => Promise<Transform>;
/**
 * Decrypts and downloads an AES256-CBC encrypted file given the keys.
 * The file is the ciphertext followed by a 10 byte MAC.
 *
 * When the whole file is downloaded and `macKey` is given, the MAC is checked and the
 * stream errors if it does not match. Decrypted bytes are streamed as they arrive, so
 * a consumer reading the stream must treat its data as untrusted until the stream ends
 * without an error. Range downloads (`startByte`/`endByte`) cannot check the MAC.
 *
 * @param downloadUrl - the link of the encrypted file
 * @param keys - the keys from {@link getMediaKeys}
 * @param opts - which part to download, and how
 * @returns the decrypted file as a stream
 */
export declare const downloadEncryptedContent: (downloadUrl: string, { cipherKey, iv, macKey }: MediaDecryptionKeyInfo, opts?: MediaDownloadOptions) => Promise<Transform>;
/**
 * Gives the file extension for a message's file.
 *
 * @param message - the content
 * @returns the extension: `'.jpeg'` for locations and products, otherwise the end of the MIME type without a dot,
 * for example `'mp4'`
 */
export declare function extensionForMediaMessage(message: WAMessageContent): string;
type MediaUploadResult = {
    url?: string;
    direct_path?: string;
    handle?: string;
    thumbnail_info?: {
        thumbnail_direct_path?: string;
        thumbnail_sha256?: string;
    };
    meta_hmac?: string;
    ts?: number;
    fbid?: number;
};
/** What {@link uploadWithNodeHttp} uploads, and where. */
export type UploadParams = {
    /** Where to upload to. */
    url: string;
    /** The file. */
    filePath: string;
    /** The headers of the request. */
    headers: Record<string, string>;
    /** How long nothing may happen before the upload fails, in milliseconds. 60 seconds by default. */
    timeoutMs?: number;
    /** The proxy to use. */
    agent?: Agent;
};
/**
 * Uploads a file without loading it into memory. Works on Node.js and Bun.
 *
 * @param params - the file, and where to upload it
 * @param redirectCount - how many redirects were already followed
 * @returns WhatsApp's answer
 */
export declare const uploadWithNodeHttp: ({ url, filePath, headers, timeoutMs, agent }: UploadParams, redirectCount?: number) => Promise<MediaUploadResult | undefined>;
/**
 * Makes the function that uploads files to WhatsApp.
 *
 * @param config - the socket's config
 * @param refreshMediaConn - gets permission to upload, again if asked to
 * @returns the function
 */
export declare const getWAUploadToServer: ({ customUploadHosts, fetchAgent, logger, options }: SocketConfig, refreshMediaConn: (force: boolean) => Promise<MediaConnInfo>) => WAMediaUploadFunction;
/**
 * Builds the stanza that asks the phone to upload a file again.
 *
 * @param key - the message
 * @param mediaKey - the media key
 * @param meId - your own JID
 * @returns the stanza
 */
export declare const encryptMediaRetryRequest: (key: WAMessageKey, mediaKey: Uint8Array | string, meId: string) => BinaryNode;
/**
 * Reads the phone's answer to a request to upload a file again.
 *
 * @param node - the stanza
 * @returns the message, with the encrypted answer or an error
 */
export declare const decodeMediaRetryNode: (node: BinaryNode) => {
    key: WAMessageKey;
    media?: {
        ciphertext: Uint8Array;
        iv: Uint8Array;
    };
    error?: Boom;
};
/**
 * Decrypts the phone's answer to a request to upload a file again.
 *
 * @param media - the encrypted answer
 * @param mediaKey - the media key
 * @param msgId - the message's ID
 * @returns the answer, with the file's new path
 */
export declare const decryptMediaRetryData: ({ ciphertext, iv }: {
    ciphertext: Uint8Array;
    iv: Uint8Array;
}, mediaKey: Uint8Array | string, msgId: string) => proto.MediaRetryNotification;
/**
 * Turns the phone's result code into an HTTP status code.
 *
 * @param code - the result
 * @returns the status code
 */
export declare const getStatusCodeForMediaRetry: (code: number) => 200 | 412 | 404 | 418;
export {};
