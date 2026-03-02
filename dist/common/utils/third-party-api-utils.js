"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchDataFromUrl = fetchDataFromUrl;
const axios_1 = require("axios");
async function fetchDataFromUrl(requestConfig) {
    const { url, method, data, timeout, headers, signal } = requestConfig;
    try {
        const axiosConfig = {
            method,
            url,
            timeout,
            headers,
            ...(method === 'POST' ? { data } : {}),
            signal,
        };
        const response = await (0, axios_1.default)(axiosConfig);
        if (response.status >= 200 && response.status < 300) {
            return response.data;
        }
        else {
            throw new Error(`API returned status ${response.status}`);
        }
    }
    catch (error) {
        if (axios_1.default.isCancel?.(error) || error?.code === 'ERR_CANCELED' || error?.message === 'canceled') {
            throw new Error('Request aborted by client');
        }
        throw error;
    }
}
//# sourceMappingURL=third-party-api-utils.js.map