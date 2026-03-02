"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierName = exports.SupplierPrefixService = void 0;
const common_1 = require("@nestjs/common");
const app_constants_1 = require("../../../../common/constants/app.constants");
const logger_service_1 = require("../../../../shared/logger/logger.service");
let SupplierPrefixService = class SupplierPrefixService {
    loggerService;
    databaseService;
    configDocs = {};
    constructor(loggerService, databaseService) {
        this.loggerService = loggerService;
        this.databaseService = databaseService;
    }
    async generateSupplierNamePrefix(accessCode, supplierCode, clientCode) {
        const credentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
        if (!credentialsDoc?.ACCESS_CODE_INFO) {
            this.loggerService.warn(`Config object not found in mongo collection for Supplier: ${supplierCode} and Client: ${clientCode}`);
            return null;
        }
        const accessCodesInfo = credentialsDoc.ACCESS_CODE_INFO;
        for (const key of Object.values(SupplierName)) {
            const supplierObj = accessCodesInfo[key];
            if (supplierObj?.ACCESS_CODE === Number(accessCode) && supplierObj?.IsActive) {
                this.loggerService.log(`Configured SupplierName: ${key} on the basis of AccessCode: ${accessCode}`);
                return key;
            }
        }
        return null;
    }
};
exports.SupplierPrefixService = SupplierPrefixService;
exports.SupplierPrefixService = SupplierPrefixService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [logger_service_1.LoggerService, Object])
], SupplierPrefixService);
var SupplierName;
(function (SupplierName) {
    SupplierName["OTTILA"] = "OTTILA";
    SupplierName["RESTEL"] = "RESTEL";
    SupplierName["RATESPRO"] = "RATESPRO";
    SupplierName["HOTELBEDS"] = "HOTELBEDS";
    SupplierName["MAGICROOMS"] = "MAGICROOMS";
    SupplierName["SUNHOTELS"] = "SUNHOTELS";
    SupplierName["YOUTRAVEL"] = "YOUTRAVEL";
    SupplierName["TRAVELLANDA"] = "TRAVELLANDA";
    SupplierName["BEDWITHEASE"] = "BEDWITHEASE";
    SupplierName["BOOKABED"] = "BOOKABED";
    SupplierName["STUBA"] = "STUBA";
    SupplierName["TBOHOLIDAY"] = "TBOHOLIDAY";
    SupplierName["DNATATRAVEL"] = "DNATATRAVEL";
    SupplierName["JUMBONLINE"] = "JUMBONLINE";
    SupplierName["HUMMINBIRD"] = "HUMMINBIRD";
})(SupplierName || (exports.SupplierName = SupplierName = {}));
//# sourceMappingURL=supplier-prefix.service.js.map