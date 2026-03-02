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
exports.SupplierDownloadController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const logger_service_1 = require("../../../shared/logger/logger.service");
const download_service_1 = require("../gte/services/download.service");
const download_service_2 = require("../loka/services/download.service");
const download_service_3 = require("../rfox/services/download.service");
const supplier_code_guard_1 = require("./../../../common/guards/supplier-code.guard");
const download_service_4 = require("../rthwk/services/download.service");
const download_service_5 = require("../tboh/services/download.service");
const download_service_6 = require("./../tmk/services/download.service");
const download_service_7 = require("../tgx/services/download.service");
const client_code_guard_1 = require("../../../common/guards/client-code.guard");
const download_service_8 = require("./../mgb/services/download.service");
const download_service_9 = require("../hb/services/download.service");
const download_service_10 = require("../nst/services/download.service");
const download_service_11 = require("../hsn/services/download.service");
let SupplierDownloadController = class SupplierDownloadController {
    loggerService;
    rfoxDownloadService;
    gteDownloadService;
    lokaDownloadService;
    rthwkDownloadService;
    tbohDownloadService;
    tgDownloadService;
    tmkDownloadService;
    mgbDownloadService;
    hbDownloadService;
    nstDownloadService;
    hsnDownloadService;
    constructor(loggerService, rfoxDownloadService, gteDownloadService, lokaDownloadService, rthwkDownloadService, tbohDownloadService, tgDownloadService, tmkDownloadService, mgbDownloadService, hbDownloadService, nstDownloadService, hsnDownloadService) {
        this.loggerService = loggerService;
        this.rfoxDownloadService = rfoxDownloadService;
        this.gteDownloadService = gteDownloadService;
        this.lokaDownloadService = lokaDownloadService;
        this.rthwkDownloadService = rthwkDownloadService;
        this.tbohDownloadService = tbohDownloadService;
        this.tgDownloadService = tgDownloadService;
        this.tmkDownloadService = tmkDownloadService;
        this.mgbDownloadService = mgbDownloadService;
        this.hbDownloadService = hbDownloadService;
        this.nstDownloadService = nstDownloadService;
        this.hsnDownloadService = hsnDownloadService;
    }
    activeDownloadControllers = new Map();
    getTaskKey(supplierCode, clientCode, accessCode) {
        return `${supplierCode}_${clientCode ?? ''}_${accessCode ?? ''}`;
    }
    getSupplierService(supplierCode) {
        const SupplierCode = supplierCode.toLowerCase();
        switch (SupplierCode) {
            case 'rfox':
                return this.rfoxDownloadService;
            case 'gte':
                return this.gteDownloadService;
            case 'loka':
                return this.lokaDownloadService;
            case 'rthwk':
                return this.rthwkDownloadService;
            case 'tboh':
                return this.tbohDownloadService;
            case 'tg':
                return this.tgDownloadService;
            case 'tmk':
                return this.tmkDownloadService;
            case 'mgb':
                return this.mgbDownloadService;
            case 'hb':
                return this.hbDownloadService;
            case 'nst':
                return this.nstDownloadService;
            case 'hsn':
                return this.hsnDownloadService;
            default:
                this.loggerService.warn(`Service not defined for supplier: ${supplierCode}`);
                throw new common_1.HttpException(`Service not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async cancelDownload(res, supplierCode, clientCode, accessCode) {
        const key = this.getTaskKey(supplierCode, clientCode, accessCode);
        const controller = this.activeDownloadControllers.get(key);
        if (!controller) {
            this.loggerService.warn(`No active download found to cancel`);
            return res.status(404).json({ message: 'No active download found to cancel' });
        }
        controller.abort();
        this.activeDownloadControllers.delete(key);
        return res.status(200).json({
            message: `Download cancelled for supplier: ${supplierCode}`,
        });
    }
    attachAbortResponse(controller, res, supplierCode) {
        controller.signal.addEventListener('abort', () => {
            if (!res.headersSent) {
                this.loggerService.warn(`Download aborted for supplier: ${supplierCode}`);
                res.status(499).json({ message: 'Request aborted' });
            }
        });
    }
    async downloadCountries(supplierCode, res, clientCode, accessCode) {
        this.loggerService.log(`Starting download Country request for supplier: ${supplierCode}`);
        const supplierService = this.getSupplierService(supplierCode);
        const key = this.getTaskKey(supplierCode, clientCode, accessCode);
        const controller = new AbortController();
        this.activeDownloadControllers.set(key, controller);
        this.attachAbortResponse(controller, res, supplierCode);
        try {
            const savedCountries = await supplierService.downloadCountry(supplierCode, controller.signal, clientCode, accessCode);
            if (!res.headersSent)
                return res.status(200).json(savedCountries);
        }
        catch (err) {
            if (!res.headersSent)
                return res.status(500).json({ message: 'Error occurred' });
        }
        finally {
            this.activeDownloadControllers.delete(key);
        }
    }
    async downloadCity(supplierCode, res, clientCode, accessCode) {
        this.loggerService.log(`Starting download city request for supplier: ${supplierCode}`);
        const supplierService = this.getSupplierService(supplierCode);
        const key = this.getTaskKey(supplierCode, clientCode, accessCode);
        const controller = new AbortController();
        this.activeDownloadControllers.set(key, controller);
        this.attachAbortResponse(controller, res, supplierCode);
        try {
            const savedCity = await supplierService.downloadCity(supplierCode, controller.signal, clientCode, accessCode);
            if (!res.headersSent)
                return res.status(200).json(savedCity);
        }
        catch (err) {
            if (!res.headersSent)
                return res.status(500).json({ message: 'Error occurred' });
        }
        finally {
            this.activeDownloadControllers.delete(key);
        }
    }
    async downloadHotel(supplierCode, res, clientCode, accessCode) {
        this.loggerService.log(`Starting download hotels request for supplier: ${supplierCode}`);
        const supplierService = this.getSupplierService(supplierCode);
        const key = this.getTaskKey(supplierCode, clientCode, accessCode);
        const controller = new AbortController();
        this.activeDownloadControllers.set(key, controller);
        this.attachAbortResponse(controller, res, supplierCode);
        try {
            const savedHotel = await supplierService.downloadHotel(supplierCode, controller.signal, clientCode, accessCode);
            if (!res.headersSent)
                return res.status(200).json(savedHotel);
        }
        catch (err) {
            if (!res.headersSent)
                return res.status(500).json({ message: 'Error occurred' });
        }
        finally {
            this.activeDownloadControllers.delete(key);
        }
    }
};
exports.SupplierDownloadController = SupplierDownloadController;
__decorate([
    (0, common_1.Post)('/cancel'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', required: false }),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __param(2, (0, common_1.Headers)('clientCode')),
    __param(3, (0, common_1.Headers)('accessCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], SupplierDownloadController.prototype, "cancelDownload", null);
__decorate([
    (0, common_1.Post)('/savecountry'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Headers)('supplierCode')),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Headers)('clientCode')),
    __param(3, (0, common_1.Headers)('accessCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String]),
    __metadata("design:returntype", Promise)
], SupplierDownloadController.prototype, "downloadCountries", null);
__decorate([
    (0, common_1.Post)('/savecity'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Headers)('supplierCode')),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Headers)('clientCode')),
    __param(3, (0, common_1.Headers)('accessCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String]),
    __metadata("design:returntype", Promise)
], SupplierDownloadController.prototype, "downloadCity", null);
__decorate([
    (0, common_1.Post)('/savehotel'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Headers)('supplierCode')),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Headers)('clientCode')),
    __param(3, (0, common_1.Headers)('accessCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String]),
    __metadata("design:returntype", Promise)
], SupplierDownloadController.prototype, "downloadHotel", null);
exports.SupplierDownloadController = SupplierDownloadController = __decorate([
    (0, swagger_1.ApiTags)('Downaload'),
    (0, common_1.UseGuards)(supplier_code_guard_1.SupplierCodeGuard, client_code_guard_1.ClientCodeGuard),
    (0, common_1.Controller)('/api/v1/content/download'),
    __metadata("design:paramtypes", [logger_service_1.LoggerService,
        download_service_3.RfoxDownloadService,
        download_service_1.GteDownloadService,
        download_service_2.LokaDownloadService,
        download_service_4.RthwkDownloadService,
        download_service_5.TbohDownloadService,
        download_service_7.TgDownloadService,
        download_service_6.TmkDownloadService,
        download_service_8.MgbDownloadService,
        download_service_9.HbDownloadService,
        download_service_10.NstDownloadService,
        download_service_11.HsnDownloadService])
], SupplierDownloadController);
//# sourceMappingURL=supplier-download.controller.js.map