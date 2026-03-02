"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeText = normalizeText;
function normalizeText(input) {
    if (!input)
        return input;
    const normalized = input.normalize('NFKD');
    const withoutDiacritics = normalized.replace(/[\u0300-\u036f]/g, '');
    const asciiOnly = withoutDiacritics.replace(/[^\x00-\x7F]/g, '');
    const cleaned = asciiOnly.trim();
    return cleaned || input;
}
//# sourceMappingURL=normalize-name-utils.js.map