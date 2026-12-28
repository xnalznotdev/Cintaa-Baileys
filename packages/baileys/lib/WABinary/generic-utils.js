import { Boom } from '@hapi/boom';
import { proto } from 'protococktail';
import {} from './types.js';
// some extra useful utilities
const indexCache = new WeakMap();
/**
 * Finds the children of a node with a certain tag.
 *
 * @param node - the node
 * @param childTag - the tag
 * @returns the children. Empty if there are none
 */
export const getBinaryNodeChildren = (node, childTag) => {
    if (!node || !Array.isArray(node.content))
        return [];
    let index = indexCache.get(node);
    // Build the index once per node
    if (!index) {
        index = new Map();
        for (const child of node.content) {
            let arr = index.get(child.tag);
            if (!arr)
                index.set(child.tag, (arr = []));
            arr.push(child);
        }
        indexCache.set(node, index);
    }
    // Return first matching child
    return index.get(childTag) || [];
};
/**
 * Finds the first child of a node with a certain tag.
 *
 * @param node - the node
 * @param childTag - the tag
 * @returns the child, or `undefined`
 */
export const getBinaryNodeChild = (node, childTag) => {
    return getBinaryNodeChildren(node, childTag)[0];
};
/**
 * Gives all children of a node.
 *
 * @param node - the node
 * @returns the children. Empty if its content isn't a list
 */
export const getAllBinaryNodeChildren = ({ content }) => {
    if (Array.isArray(content)) {
        return content;
    }
    return [];
};
/**
 * Reads the bytes in a child.
 *
 * @param node - the node
 * @param childTag - the child's tag
 * @returns the bytes, or `undefined`
 */
export const getBinaryNodeChildBuffer = (node, childTag) => {
    const child = getBinaryNodeChild(node, childTag)?.content;
    if (Buffer.isBuffer(child) || child instanceof Uint8Array) {
        return child;
    }
};
/**
 * Reads the text in a child.
 *
 * @param node - the node
 * @param childTag - the child's tag
 * @returns the text, or `undefined`
 */
export const getBinaryNodeChildString = (node, childTag) => {
    const child = getBinaryNodeChild(node, childTag)?.content;
    if (Buffer.isBuffer(child) || child instanceof Uint8Array) {
        return Buffer.from(child).toString('utf-8');
    }
    else if (typeof child === 'string') {
        return child;
    }
};
/**
 * Reads the number in a child.
 *
 * @param node - the node
 * @param childTag - the child's tag
 * @param length - how many bytes it has
 * @returns the number, or `undefined`
 */
export const getBinaryNodeChildUInt = (node, childTag, length) => {
    const buff = getBinaryNodeChildBuffer(node, childTag);
    if (buff) {
        return bufferToUInt(buff, length);
    }
};
/**
 * Checks that WhatsApp didn't answer with an error.
 *
 * @param node - the answer
 * @throws `Boom` with WhatsApp's text and its code in `data`. Group creation and addition limits
 * are available in `output.payload.rateLimit` when supplied.
 */
export const assertNodeErrorFree = (node) => {
    const errNode = getBinaryNodeChild(node, 'error');
    if (errNode) {
        const error = new Boom(errNode.attrs.text || 'Unknown error', { data: +errNode.attrs.code });
        // Group add/create replies carry either a participant cap or a timed restriction.
        if (errNode.attrs.code === '429' && errNode.attrs.text === 'rate-overlimit') {
            const limit = getBinaryNodeChild(errNode, 'rate_limit')?.attrs;
            const count = Number(limit?.participant_limit);
            const backoff = Number(limit?.backoff);
            if (Number.isSafeInteger(count) && count > 0) {
                error.output.payload.rateLimit = { participantLimit: count };
            }
            else if (Number.isSafeInteger(backoff) && backoff >= 0 && (limit?.type === 'group' || limit?.type === 'user')) {
                error.output.payload.rateLimit = { type: limit.type, backoff };
            }
        }
        throw error;
    }
};
/**
 * Turns children that each have a name and a value into an object.
 *
 * @param node - the node
 * @param tag - the children's tag
 * @returns the values by name
 */
export const reduceBinaryNodeToDictionary = (node, tag) => {
    const nodes = getBinaryNodeChildren(node, tag);
    const dict = nodes.reduce((dict, { attrs }) => {
        if (typeof attrs.name === 'string') {
            dict[attrs.name] = attrs.value || attrs.config_value;
        }
        else {
            dict[attrs.config_code] = attrs.value || attrs.config_value;
        }
        return dict;
    }, {});
    return dict;
};
/**
 * Decodes the `<message>` children of a node.
 *
 * @param node - the node
 * @returns the messages
 */
export const getBinaryNodeMessages = ({ content }) => {
    const msgs = [];
    if (Array.isArray(content)) {
        for (const item of content) {
            if (item.tag === 'message') {
                msgs.push(proto.WebMessageInfo.decode(item.content).toJSON());
            }
        }
    }
    return msgs;
};
function bufferToUInt(e, t) {
    let a = 0;
    for (let i = 0; i < t; i++) {
        a = 256 * a + e[i];
    }
    return a;
}
const tabs = (n) => '\t'.repeat(n);
/**
 * Writes a node as XML, for logs.
 *
 * @param node - the node
 * @param i - how far to indent it
 * @returns the text
 */
export function binaryNodeToString(node, i = 0) {
    if (!node) {
        return node;
    }
    if (typeof node === 'string') {
        return tabs(i) + node;
    }
    if (node instanceof Uint8Array) {
        return tabs(i) + Buffer.from(node).toString('hex');
    }
    if (Array.isArray(node)) {
        return node.map(x => tabs(i + 1) + binaryNodeToString(x, i + 1)).join('\n');
    }
    const children = binaryNodeToString(node.content, i + 1);
    const tag = `<${node.tag} ${Object.entries(node.attrs || {})
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => `${k}='${v}'`)
        .join(' ')}`;
    const content = children ? `>\n${children}\n${tabs(i)}</${node.tag}>` : '/>';
    return tag + content;
}
