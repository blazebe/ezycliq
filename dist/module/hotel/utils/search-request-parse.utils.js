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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchRequestParseUtils = void 0;
const retrieval_service_1 = require("./../../suppliers/loka/services/retrieval.service");
const retrieval_service_2 = require("./../../suppliers/gte/services/retrieval.service");
const logger_service_1 = require("./../../../shared/logger/logger.service");
const common_1 = require("@nestjs/common");
const retrieval_services_1 = require("./../../suppliers/tboh/services/retrieval.services");
const retrieval_service_3 = require("./../../suppliers/rthwk/services/retrieval.service");
const retrieval_services_2 = require("./../../suppliers/tmk/services/retrieval.services");
const retrieval_services_3 = require("../../suppliers/tgx/services/retrieval.services");
let SearchRequestParseUtils = class SearchRequestParseUtils {
    loggerService;
    gteRetrievalService;
    lokaRetrievalService;
    tbohRetrievalService;
    rthwkRetrievalService;
    tgRetrievalService;
    tmkRetrievalService;
    constructor(loggerService, gteRetrievalService, lokaRetrievalService, tbohRetrievalService, rthwkRetrievalService, tgRetrievalService, tmkRetrievalService) {
        this.loggerService = loggerService;
        this.gteRetrievalService = gteRetrievalService;
        this.lokaRetrievalService = lokaRetrievalService;
        this.tbohRetrievalService = tbohRetrievalService;
        this.rthwkRetrievalService = rthwkRetrievalService;
        this.tgRetrievalService = tgRetrievalService;
        this.tmkRetrievalService = tmkRetrievalService;
    }
    getSupplierService(supplierCode) {
        const code = supplierCode.toLowerCase();
        switch (code) {
            case "gte":
                return this.gteRetrievalService;
            case "loka":
                return this.lokaRetrievalService;
            case "tboh":
                return this.tbohRetrievalService;
            case "rthwk":
                return this.rthwkRetrievalService;
            case "tg":
                return this.tgRetrievalService;
            case "tmk":
                return this.tmkRetrievalService;
            default:
                this.loggerService.warn(`Services not defined for supplier: ${supplierCode}`);
                throw new common_1.HttpException(`Services not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    extractSearchCriteria(commonRequest) {
        const searchCriteria = commonRequest?.Hotels?.Hotel?.SearchCriteria;
        if (!searchCriteria) {
            this.loggerService.warn("Missing search criteria in Request Body");
            return null;
        }
        const isValid = this.validateRequiredSearchFields(searchCriteria);
        if (!isValid) {
            return null;
        }
        return searchCriteria;
    }
    async getHotelCodes(supplierCode, searchCriteria, accessCode, clientCode) {
        const hotelCodesFromRequest = searchCriteria?.Supplier?.HotelCodes || [];
        const cityCodes = searchCriteria?.Supplier?.CityCodes || [];
        if (hotelCodesFromRequest.length > 0) {
            this.loggerService.log(`Using provided hotel codes for supplier: ${supplierCode}, hotelCodes: ${hotelCodesFromRequest}`);
            return hotelCodesFromRequest;
        }
        if (cityCodes.length > 0) {
            this.loggerService.log(`Fetching hotel codes for supplier: ${supplierCode}, cityCodes: ${cityCodes}`);
            const supplierService = this.getSupplierService(supplierCode);
            const hotelCodesResponse = await supplierService.getHotelsCode(supplierCode, cityCodes, accessCode, clientCode);
            if (!hotelCodesResponse || hotelCodesResponse?.length === 0) {
                this.loggerService.warn(`No hotel codes found for cityCodes: ${cityCodes}`);
                return null;
            }
            return hotelCodesResponse;
        }
        this.loggerService.warn("Missing both hotel codes and city codes in Search Request.");
        return null;
    }
    validateRequiredSearchFields(searchCriteria) {
        const errors = [];
        const stay = searchCriteria?.Stay;
        if (!stay?.CheckIn)
            errors.push("Missing Stay.CheckIn");
        if (!stay?.CheckOut)
            errors.push("Missing Stay.CheckOut");
        const checkIn = stay?.CheckIn;
        const checkOut = stay?.CheckOut;
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (checkIn && !dateRegex.test(checkIn)) {
            errors.push("Stay.CheckIn must be in 'YYYY-MM-DD' format.");
        }
        if (checkOut && !dateRegex.test(checkOut)) {
            errors.push("Stay.CheckOut must be in 'YYYY-MM-DD' format.");
        }
        if (checkIn && checkOut && dateRegex.test(checkIn) && dateRegex.test(checkOut)) {
            const checkInDate = new Date(checkIn);
            const checkOutDate = new Date(checkOut);
            if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
                errors.push("Invalid Stay.CheckIn or Stay.CheckOut date.");
            }
            else if (checkInDate >= checkOutDate) {
                errors.push("Stay.CheckIn date must be earlier than Stay.CheckOut date.");
            }
        }
        const roomList = Array.isArray(searchCriteria?.Rooms?.Room)
            ? searchCriteria.Rooms.Room
            : searchCriteria?.Rooms?.Room
                ? [searchCriteria.Rooms.Room]
                : [];
        if (roomList.length === 0) {
            errors.push("No rooms provided in Rooms.Room");
        }
        if (errors.length > 0) {
            this.loggerService.warn(`Validation failed: ${errors.join(", ")}`);
            return false;
        }
        return true;
    }
};
exports.SearchRequestParseUtils = SearchRequestParseUtils;
exports.SearchRequestParseUtils = SearchRequestParseUtils = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logger_service_1.LoggerService,
        retrieval_service_2.GteRetrievalService,
        retrieval_service_1.LokaRetrievalService,
        retrieval_services_1.TbohRetrievalService,
        retrieval_service_3.RthwkRetrievalService,
        retrieval_services_3.TgRetrievalService,
        retrieval_services_2.TmkRetrievalService])
], SearchRequestParseUtils);
//# sourceMappingURL=search-request-parse.utils.js.map