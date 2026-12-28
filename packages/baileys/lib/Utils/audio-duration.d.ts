import type { FileHandle } from 'fs/promises';
/** random access to the bytes of a file or buffer */
export type ByteSource = {
    size: number;
    /** returns up to `length` bytes at `offset`; fewer only at the end of the source */
    read(offset: number, length: number): Promise<Buffer>;
};
export declare const bufferSource: (buffer: Buffer) => ByteSource;
export declare const fileSource: (file: FileHandle) => Promise<ByteSource>;
export type Mp4Box = {
    type: string;
    start: number;
    end: number;
};
/** how many more box headers one parse of a file may read, shared by every readMp4Boxes call of the parse */
export type Mp4BoxBudget = {
    boxes: number;
};
export declare const newMp4BoxBudget: () => Mp4BoxBudget;
/** lists the boxes between start & end of an MP4/MOV file; start & end of each box exclude its header */
export declare const readMp4Boxes: (source: ByteSource, start: number, end: number, budget: Mp4BoxBudget) => Promise<Mp4Box[]>;
export declare const readMp4BoxData: (source: ByteSource, box: Mp4Box, length: number) => Promise<Buffer<ArrayBufferLike>>;
/** the timescale & duration of an mvhd or mdhd box, which share the layout of these two fields */
export declare const readMp4TimedHeader: (source: ByteSource, box: Mp4Box | undefined) => Promise<{
    timescale: number;
    duration: number;
} | undefined>;
/**
 * The duration of the first sound or video track of an MP4/M4A file: the track's edit list (which trims
 * the encoder's priming samples), else its media header, else the movie header. A fragmented file (as
 * recorded by browsers) has none of these, so its mvex/mehd is used, else the track's fragments are added up.
 */
export declare const readMp4TrackDuration: (source: ByteSource, handlerType: "soun" | "vide") => Promise<number | undefined>;
/** header + 255 lacing values + 255 segments of 255 bytes */
export declare const OGG_MAX_PAGE_SIZE: number;
/** the checksum of a whole Ogg page, whatever its checksum field holds */
export declare const oggCrc: (page: Buffer) => number;
export type OggPage = {
    serial: number;
    granule: number | undefined;
    lacingStart: number;
    payloadStart: number;
    end: number;
};
/** parses the page starting at `offset` of `data`, if all of it is within `data` */
export declare const parseOggPage: (data: Buffer, offset: number, checkCrc: boolean) => OggPage | undefined;
/** the duration in seconds of the audio in `source`, or undefined if the format isn't recognised */
export declare const readAudioDuration: (source: ByteSource) => Promise<number | undefined>;
/** the mimetype to send the audio in `source` with, or undefined if WhatsApp has none for its format */
export declare const readAudioMimetype: (source: ByteSource) => Promise<string | undefined>;
