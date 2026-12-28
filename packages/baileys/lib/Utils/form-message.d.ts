import type { proto } from 'protococktail';
import type { FormAnswers, FormOptions } from '../Types/index.js';
/** Button and flow name of a form that travels inside the message (WAWebInteractiveMessagesNativeFlowName) */
export declare const FORM_NATIVE_FLOW = "form_message";
/**
 * Builds the native flow of a form, with the limits of WAWebMultiStepFormPayloadParser: a client shows
 * nothing at all when one part of the form is invalid, so every limit is an error here.
 */
export declare const buildFormNativeFlow: (form: FormOptions) => proto.Message.InteractiveMessage.INativeFlowMessage;
/**
 * Reads the answers of a form. WA Web sends them as they are (WAWebMultiStepFormResponseUtils.sendFormResponse).
 * Other clients put them as JSON in `response`.
 */
export declare const parseFormAnswers: (params: unknown) => FormAnswers | undefined;
