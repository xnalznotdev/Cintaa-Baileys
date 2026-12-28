import type { proto } from 'protococktail';
import type { MessageContentGenerationOptions, WAMediaUpload } from '../Types/index.js';
type DocumentPreview = Pick<proto.Message.IDocumentMessage, 'jpegThumbnail' | 'thumbnailDirectPath' | 'thumbnailSha256' | 'thumbnailEncSha256' | 'thumbnailWidth' | 'thumbnailHeight'>;
/**
 * Starts to make the two previews WA Web sends with a PDF (WAWebDocumentUploadEnrichment,
 * WAWebMediaUploadMediaWithPrep): a tiny one inside the message and a larger one that is uploaded, encrypted with
 * the media key of the document. Without a media key, as in channels, only the tiny one is made.
 *
 * @returns `result`, which never rejects and is `undefined` if there is no preview after 30 seconds or it failed, and
 * `cancel`, for when the document itself could not be sent
 */
export declare const startDocumentPreview: (image: WAMediaUpload, mediaKey: Buffer<ArrayBuffer> | undefined, options: MessageContentGenerationOptions) => {
    result: Promise<DocumentPreview | undefined>;
    cancel: () => void;
};
export {};
