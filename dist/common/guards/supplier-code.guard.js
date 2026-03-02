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
exports.SupplierCodeGuard = void 0;
const common_1 = require("@nestjs/common");
const logger_service_1 = require("../../shared/logger/logger.service");
const app_constants_1 = require("./../constants/app.constants");
let SupplierCodeGuard = class SupplierCodeGuard {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const supplierCodeRaw = request.headers['suppliercode'];
        if (!supplierCodeRaw || typeof supplierCodeRaw !== 'string') {
            this.loggerService.warn('Missing or invalid type of "supplierCode" in request headers.');
            throw new common_1.BadRequestException('Missing or invalid type of "supplierCode" in request headers.');
        }
        const supplierCode = supplierCodeRaw.trim()?.toLowerCase();
        const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
        if (!supplierConfigDocs) {
            throw new common_1.BadRequestException(`Invalid Supplier Code or This Supplier is not active: ${supplierCode}`);
        }
        this.loggerService.log(`Verified supplierCode: ${supplierCode}`);
        return true;
    }
};
exports.SupplierCodeGuard = SupplierCodeGuard;
exports.SupplierCodeGuard = SupplierCodeGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], SupplierCodeGuard);
//# sourceMappingURL=supplier-code.guard.js.map