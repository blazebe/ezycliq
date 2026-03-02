"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierModule = void 0;
const rfox_module_1 = require("./rfox/rfox.module");
const supplier_retrieval_controller_1 = require("./controller/supplier-retrieval.controller");
const common_1 = require("@nestjs/common");
const supplier_download_controller_1 = require("./controller/supplier-download.controller");
const gte_module_1 = require("./gte/gte.module");
const loka_module_1 = require("./loka/loka.module");
const rthwk_module_1 = require("./rthwk/rthwk.module");
const tboh_module_1 = require("./tboh/tboh.module");
const tg_module_1 = require("./tgx/tg.module");
const tmk_module_1 = require("./tmk/tmk.module");
const mgb_module_1 = require("./mgb/mgb.module");
const hb_module_1 = require("./hb/hb.module");
const nst_module_1 = require("./nst/nst.module");
const hsn_module_1 = require("./hsn/hsn.module");
let SupplierModule = class SupplierModule {
};
exports.SupplierModule = SupplierModule;
exports.SupplierModule = SupplierModule = __decorate([
    (0, common_1.Module)({
        imports: [rfox_module_1.RfoxModule, gte_module_1.GteModule, loka_module_1.LokaModule, rthwk_module_1.RthwkModule, tboh_module_1.TbohModule, tg_module_1.TgModule, tmk_module_1.TmkModule, mgb_module_1.MgbModule, hb_module_1.HbModule, nst_module_1.NstModule, hsn_module_1.HsnModule],
        controllers: [supplier_retrieval_controller_1.SupplierRetrievalController, supplier_download_controller_1.SupplierDownloadController]
    })
], SupplierModule);
//# sourceMappingURL=supplier.module.js.map