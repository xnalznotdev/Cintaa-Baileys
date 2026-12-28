import type { WAMediaUpload } from '../Types/index.js';
import type { ILogger } from './logger.js';
import { type ReadOptions } from './media-stream.js';
/**
 * How a file differs from the voice notes of WhatsApp's phone apps:
 *
 * - `not-ogg-opus`: it is another kind of audio, such as MP3, M4A or WebM.
 * - `not-mono`: it has more than one channel.
 * - `not-16khz`: its audio is encoded for a sample rate above 16 kHz. WhatsApp records at 16 kHz.
 * - `single-frame-packets`: its first Opus packet holds one frame, as `ffmpeg` and WhatsApp Web write them. The phone
 *   apps put several in a packet, and iPhones were reported to refuse files from `ffmpeg` for this.
 * - `damaged`: it is Ogg Opus, but no intact audio was found in it.
 */
export type VoiceNoteIssue = 'not-ogg-opus' | 'not-mono' | 'not-16khz' | 'single-frame-packets' | 'damaged';
/**
 * Tells how a file differs from the voice notes of WhatsApp's phone apps. Reads it only up to the first audio.
 *
 * @param audio - the bytes of the file, or its path
 * @returns the differences. Empty if none were found, which doesn't prove that the rest of the file is intact
 * @example
 * ```ts
 * const issues = await getVoiceNoteIssues('./hello.mp3') // ['not-ogg-opus']
 * ```
 */
export declare const getVoiceNoteIssues: (audio: Buffer | string) => Promise<VoiceNoteIssue[]>;
/**
 * Rewrites an Ogg Opus stream so that its packets hold several frames. The audio is not encoded again, and
 * samples the file cuts off its end stay cut off.
 * This is the layout that was reported to play on an iPhone in WhiskeySockets/Baileys#2648: 60 ms in a
 * packet, a packet in a page, and positions that count on from the pre-skip, as WA Web's do.
 *
 * @throws `Boom` 400 if the stream is damaged, cut short or holds no audio
 */
export declare function joinOpusFrames(chunks: AsyncIterable<Buffer>): AsyncGenerator<Buffer<ArrayBuffer>, void, unknown>;
/**
 * Gets audio ready to be sent as a voice note.
 *
 * Without `convert` it only reads the first page, to warn about audio that isn't mono Ogg Opus. With it, audio that needs no
 * change still goes through as it is. Ogg Opus that only needs other packets is rewritten while it is
 * read, and everything else is encoded with ffmpeg.
 *
 * @returns the audio to send. A stream or download comes back as a new stream, as part of it was read
 */
export declare const prepareVoiceNote: (media: WAMediaUpload, { convert, logger, opts }: {
    convert?: boolean;
    logger?: ILogger;
    opts?: ReadOptions;
}) => Promise<WAMediaUpload>;
