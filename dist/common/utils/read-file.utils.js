"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readSupplierResponse = readSupplierResponse;
const fs_1 = require("fs");
const path = require("path");
async function readSupplierResponse(fileName) {
    try {
        const filePath = path.resolve(__dirname, `../../../${fileName}.json`);
        const data = await fs_1.promises.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    }
    catch (error) {
        throw error;
    }
}
//# sourceMappingURL=read-file.utils.js.map