"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.xmlToJson = xmlToJson;
const xml2js_1 = require("xml2js");
async function xmlToJson(xml) {
    if (!xml || typeof xml !== 'string') {
        throw new Error('Invalid XML input');
    }
    return (0, xml2js_1.parseStringPromise)(xml, {
        explicitArray: false,
        trim: true,
        ignoreAttrs: false,
        explicitRoot: false,
        tagNameProcessors: [xml2js_1.processors.stripPrefix],
        attrNameProcessors: [
            xml2js_1.processors.stripPrefix,
            (name) => `_${name}`,
        ],
        mergeAttrs: true,
        charkey: '__text',
        explicitCharkey: false,
        valueProcessors: [],
    });
}
//# sourceMappingURL=xmltojson-utils.js.map