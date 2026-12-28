import { proto } from 'protococktail';
// export the WAMessage Prototypes
export { proto as WAProto };
/** What a system message is about, for example a group's new name or a member who left. */
export const WAMessageStubType = proto.WebMessageInfo.StubType;
/** How far a message got: sent, delivered, read or played. */
export const WAMessageStatus = proto.WebMessageInfo.Status;
/** Whether a chat uses phone numbers or LIDs. */
export var WAMessageAddressingMode;
(function (WAMessageAddressingMode) {
    /** Phone numbers. */
    WAMessageAddressingMode["PN"] = "pn";
    /** LIDs, which hide phone numbers. */
    WAMessageAddressingMode["LID"] = "lid";
})(WAMessageAddressingMode || (WAMessageAddressingMode = {}));
