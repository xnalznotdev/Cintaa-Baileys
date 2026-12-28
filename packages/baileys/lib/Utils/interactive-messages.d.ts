import { proto } from 'protococktail';
import type { InteractiveMessageOptions, InteractiveResponse, ListOptions, ListSection, NativeFlowButton, NativeFlowOptions, NativeFlowResponseOptions, PaymentButton, ReplyButton, ReplyButtonsOptions, TemplateButton, TemplateOptions, WAMediaUpload, WAMessage, WAMessageContent } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
/** Uploads one media item and returns the message content holding it. */
export type InteractiveMediaPreparer = (media: {
    image: WAMediaUpload;
} | {
    video: WAMediaUpload;
} | {
    document: WAMediaUpload;
    mimetype: string;
    fileName?: string;
}) => Promise<WAMessageContent>;
/**
 * Builds one button.
 *
 * @param button - the button
 * @returns the button in WhatsApp's format
 */
export declare const buildNativeFlowButton: (button: NativeFlowButton) => proto.Message.InteractiveMessage.NativeFlowMessage.INativeFlowButton;
/**
 * Builds an interactive message the way WhatsApp Web expects it.
 *
 * @param options - what you would pass as `interactive` to `sendMessage()`
 * @param prepareMedia - uploads a file
 * @param logger - gets warnings
 * @returns the message
 * @throws `Boom` 400 if there isn't exactly one of `nativeFlow`, `form` and `carousel`, or a button or the form is invalid
 */
export declare const buildInteractiveMessage: (options: InteractiveMessageOptions, prepareMedia: InteractiveMediaPreparer, logger?: ILogger) => Promise<proto.Message.IInteractiveMessage>;
/**
 * Changes an interactive message so that the device it goes to can show its buttons. Phones and linked devices
 * need different forms of copy buttons and offers.
 *
 * @param message - the content
 * @param recipientJid - the device
 * @returns the changed content, or the same object if nothing has to change
 */
export declare const patchInteractiveMessageForDevice: (message: proto.IMessage, recipientJid: string) => proto.IMessage;
/**
 * Builds the message content for `interactive`.
 *
 * With the default `copyButtonFormat: 'auto'`, this returns `{ interactiveMessage }` and 1:1 sends apply
 * {@link patchInteractiveMessageForDevice} per device. Explicit `'offer'`, `'wrapped'` and `'interactive'`
 * modes send one uniform payload to every device instead.
 *
 * @param options - what you would pass as `interactive` to `sendMessage()`
 * @param prepareMedia - uploads a file
 * @param logger - gets warnings
 * @returns the message content
 * @throws `Boom` 400 if the options are invalid, or a named `bizMode` meets a copy button that becomes an offer card
 */
export declare const buildInteractiveContent: (options: InteractiveMessageOptions, prepareMedia: InteractiveMediaPreparer, logger?: ILogger) => Promise<WAMessageContent>;
/**
 * Turns reply buttons into an interactive message with quick replies, which every app can show.
 *
 * @param options - the reply buttons
 * @returns the options for {@link buildInteractiveMessage}
 * @throws `Boom` 400 if there are no buttons
 */
export declare const replyButtonsToInteractive: (options: ReplyButtonsOptions) => Omit<InteractiveMessageOptions, "nativeFlow" | "carousel"> & {
    nativeFlow: Omit<NativeFlowOptions, "buttons"> & {
        buttons: Exclude<NativeFlowButton, PaymentButton>[];
    };
};
/**
 * Built the old kind of reply buttons.
 *
 * @param options - the reply buttons
 * @param prepareMedia - uploads a file
 * @returns nothing: it always throws
 * @throws `Boom` 400, always
 * @deprecated WhatsApp no longer shows them. Send `replyButtons` instead, see {@link replyButtonsToInteractive}.
 */
export declare const buildButtonsMessage: (options: ReplyButtonsOptions, prepareMedia: InteractiveMediaPreparer) => Promise<proto.Message.IButtonsMessage>;
/**
 * Built the buttons of the old kind of reply buttons.
 *
 * @param buttons - the buttons
 * @returns nothing: it always throws
 * @throws `Boom` 400, always
 * @deprecated WhatsApp no longer shows them. Send `replyButtons` instead.
 */
export declare const buildReplyButtons: (buttons: ReplyButton[]) => proto.Message.ButtonsMessage.IButton[];
/**
 * Builds a template message.
 *
 * @param options - the text, header and buttons
 * @param prepareMedia - uploads a file
 * @returns the message
 * @throws `Boom` 400 if there are no buttons
 */
export declare const buildTemplateMessage: (options: TemplateOptions, prepareMedia: InteractiveMediaPreparer) => Promise<proto.Message.ITemplateMessage>;
/**
 * Builds a list where people pick one row.
 *
 * @param options - the text and the rows
 * @returns the message
 * @throws `Boom` 400 if there are no rows
 */
export declare const buildListMessage: (options: ListOptions) => proto.Message.IListMessage;
/**
 * Builds the buttons of a template.
 *
 * @param buttons - the buttons
 * @returns the buttons in WhatsApp's format
 * @throws `Boom` 400 if there are none
 */
export declare const buildTemplateButtons: (buttons: TemplateButton[]) => proto.IHydratedTemplateButton[];
/**
 * Builds the sections of a list.
 *
 * @param sections - the sections
 * @returns the sections in WhatsApp's format
 * @throws `Boom` 400 if none has a row
 */
export declare const buildListSections: (sections: ListSection[]) => proto.Message.ListMessage.ISection[];
/**
 * Builds the answer to a button.
 *
 * @param options - the button's flow and your answer
 * @returns the message
 */
export declare const buildNativeFlowResponse: (options: NativeFlowResponseOptions) => proto.Message.IInteractiveResponseMessage;
/**
 * The general native flow name for the `<biz>` node: `mixed` for an interactive message. WA Web accepts
 * `mixed` for any button set (WAWebE2EProtoUtils.isValidNativeFlowName) and still validates each flow
 * from the buttons themselves.
 *
 * @param content - the message content
 * @returns `'mixed'`, or `undefined` if it isn't an interactive message
 */
export declare const getNativeFlowName: (content: WAMessageContent | null | undefined) => string | undefined;
/**
 * The `<biz>` node WhatsApp requires next to an outgoing list or interactive message,
 * decided in one place for every send path. Each type gets the node WA Web reads on receive
 * (WAWebHandleMsgParser, WAWebHandleMsgValidate):
 *
 * - interactive message: `<biz><interactive type="native_flow" v="1"><native_flow v="9" name="mixed"/></interactive></biz>`,
 *   named by {@link getNativeFlowName}. WA Web omits `v` on `<native_flow>`, but receivers show no buttons
 *   without `v="9"`. With `nativeFlow.bizMode`, and for forms and payment buttons, the node names the flow of the
 *   first button instead, in one of the two shapes of WAWebSendMsgCreateFanoutStanza.
 * - list: `<biz><list type="product_list" v="2"/></biz>`, for every list type. Receivers drop a list without the
 *   node, and the server does not deliver one sent with `type="single_select"` (it can answer with error 405).
 *
 * Returns `undefined` for every other message, templates included: they render only with an `<hsm>`
 * node the server adds for Business API senders.
 *
 * @param message - the message content
 * @returns the node, or `undefined`
 */
export declare const getBizNodeForMessage: (message: WAMessageContent | null | undefined) => BinaryNode | undefined;
/**
 * Reads what someone chose on buttons, a list, a template, a carousel or a native flow.
 *
 * @param message - a message from `messages.upsert`, or its content
 * @returns the choice, or `undefined` if the message isn't one
 */
export declare const getInteractiveResponse: (message: WAMessage | proto.IWebMessageInfo | WAMessageContent | null | undefined) => InteractiveResponse | undefined;
