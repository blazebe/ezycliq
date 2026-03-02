"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateXSignature = generateXSignature;
const CryptoJS = require("crypto-js");
function generateXSignature(apiKey, secret) {
    try {
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const dataToHash = `${apiKey}${secret}${timestamp}`;
        const hash = CryptoJS.SHA256(dataToHash).toString(CryptoJS.enc.Hex);
        return hash;
    }
    catch (err) {
        console.error("Error generating Hotelbeds X-Signature:", err?.message || err);
        return null;
    }
}
//# sourceMappingURL=xsignature-util.js.map