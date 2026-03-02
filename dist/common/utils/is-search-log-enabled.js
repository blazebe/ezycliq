"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSearchLogEnabled = isSearchLogEnabled;
function isSearchLogEnabled(arr, clientCode) {
    if (!Array.isArray(arr) || !clientCode)
        return false;
    const client = clientCode.toUpperCase();
    return arr.some(item => item?.CLIENT_CODE?.toUpperCase() === client && item?.IS_ENABLED === true);
}
//# sourceMappingURL=is-search-log-enabled.js.map