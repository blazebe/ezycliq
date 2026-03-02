"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.batchdata = batchdata;
function batchdata(data, size) {
    const batches = [];
    for (let i = 0; i < data.length; i += size) {
        batches.push(data.slice(i, i + size));
    }
    return batches;
}
//# sourceMappingURL=batch-utils.js.map