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
exports.SupplierRetrievalController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const logger_service_1 = require("../../../shared/logger/logger.service");
const get_city_code_dto_1 = require("../dto/get-city-code.dto");
const get_country_code_dto_1 = require("../dto/get-country-code.dto");
const get_city_name_dto_1 = require("./../dto/get-city-name.dto");
const get_hotel_code_dto_1 = require("../dto/get-hotel-code.dto");
const hotels_dto_1 = require("../dto/hotels.dto");
const city_code_response_dto_1 = require("../dto/city-code-response.dto");
const hotels_code_response_dto_1 = require("./../dto/hotels-code-response.dto");
const nationality_code_response_dto_1 = require("../dto/nationality-code-response.dto");
const hotel_dto_1 = require("./../dto/hotel.dto");
const city_info_response_dto_1 = require("../dto/city-info-response.dto");
const city_code_guard_1 = require("./../../../common/guards/city-code.guard");
const supplier_code_guard_1 = require("./../../../common/guards/supplier-code.guard");
const retrieval_service_1 = require("../rfox/services/retrieval.service");
const retrieval_service_2 = require("./../gte/services/retrieval.service");
const retrieval_service_3 = require("./../loka/services/retrieval.service");
const retrieval_services_1 = require("./../tboh/services/retrieval.services");
const retrieval_service_4 = require("./../rthwk/services/retrieval.service");
const retrieval_services_2 = require("./../tmk/services/retrieval.services");
const retrieval_services_3 = require("../tgx/services/retrieval.services");
const retrieval_service_5 = require("../mgb/services/retrieval.service");
let SupplierRetrievalController = class SupplierRetrievalController {
    loggerService;
    rfoxRetrievalService;
    gteRetrievalService;
    lokaRetrievalService;
    tbohRetrievalService;
    rthwkRetrievalService;
    tgRetrievalService;
    tmkRetrievalService;
    mgbRetrievalService;
    constructor(loggerService, rfoxRetrievalService, gteRetrievalService, lokaRetrievalService, tbohRetrievalService, rthwkRetrievalService, tgRetrievalService, tmkRetrievalService, mgbRetrievalService) {
        this.loggerService = loggerService;
        this.rfoxRetrievalService = rfoxRetrievalService;
        this.gteRetrievalService = gteRetrievalService;
        this.lokaRetrievalService = lokaRetrievalService;
        this.tbohRetrievalService = tbohRetrievalService;
        this.rthwkRetrievalService = rthwkRetrievalService;
        this.tgRetrievalService = tgRetrievalService;
        this.tmkRetrievalService = tmkRetrievalService;
        this.mgbRetrievalService = mgbRetrievalService;
    }
    getSupplierService(supplierCode) {
        const code = supplierCode.toLowerCase();
        switch (code) {
            case "rfox":
                return this.rfoxRetrievalService;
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
            case "mgb":
                return this.mgbRetrievalService;
            default:
                this.loggerService.warn(`Services not defined for supplier: ${supplierCode}`);
                throw new common_1.HttpException(`Services not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async getHotels(body, supplierCode, accessCode, clientCode) {
        const { cityCodes } = body;
        const supplierService = this.getSupplierService(supplierCode);
        const hotelsResult = await supplierService.getHotels(supplierCode, cityCodes, accessCode, clientCode);
        this.loggerService.log(`Get Hotels Process Completed.`);
        return {
            hotels: hotelsResult
        };
    }
    async getNationality(body, supplierCode) {
        const { countryCode } = body;
        if (!countryCode) {
            this.loggerService.warn("Country code is missing in request body");
            throw new common_1.HttpException("Country Code is required", common_1.HttpStatus.BAD_REQUEST);
        }
        const supplierService = this.getSupplierService(supplierCode);
        const nationalityResult = await supplierService.getNationality(supplierCode, countryCode);
        this.loggerService.log(`Get Nationality Id Process Completed.`);
        return {
            nationalityId: nationalityResult
        };
    }
    async getHotelDetail(body, supplierCode, res, accessCode, clientCode) {
        const { hotelCode } = body;
        if (!hotelCode) {
            this.loggerService.warn("Hotel code is missing in request body");
            throw new common_1.HttpException("Hotel Code is required", common_1.HttpStatus.BAD_REQUEST);
        }
        const supplierService = this.getSupplierService(supplierCode);
        const hotelDetailResult = await supplierService.getHotelDetail(supplierCode, hotelCode, accessCode, clientCode);
        this.loggerService.log(`Get Hotel Detail Process Completed.`);
        if (!hotelDetailResult) {
            res.status(common_1.HttpStatus.OK).json(null);
            return;
        }
        res.status(common_1.HttpStatus.OK).json(hotelDetailResult);
    }
    async getCityCode(body, supplierCode) {
        const { cityName } = body;
        if (!cityName) {
            this.loggerService.warn("City name is missing in request body");
            throw new common_1.HttpException("City Name is required", common_1.HttpStatus.BAD_REQUEST);
        }
        const supplierService = this.getSupplierService(supplierCode);
        const cityCodeResult = await supplierService.getCityCode(supplierCode, cityName);
        this.loggerService.log(`Get City Code Process Completed.`);
        return {
            cityCode: cityCodeResult
        };
    }
    async getHotelsCode(body, supplierCode, accessCode, clientCode) {
        const { cityCodes } = body;
        const supplierService = this.getSupplierService(supplierCode);
        const hotelsCodeResult = await supplierService.getHotelsCode(supplierCode, cityCodes, accessCode, clientCode);
        this.loggerService.log(`Get Hotels Code Process Completed.`);
        return {
            hotelCodes: hotelsCodeResult
        };
    }
    async getCityInfo(body, supplierCode) {
        const { countryCode } = body;
        if (!countryCode) {
            this.loggerService.warn("Country code is missing in request body");
            throw new common_1.HttpException("Country Code is required", common_1.HttpStatus.BAD_REQUEST);
        }
        const supplierService = this.getSupplierService(supplierCode);
        const cityNameResult = await supplierService.getCityInfo(supplierCode, countryCode);
        this.loggerService.log(`Get City Info Process Completed.`);
        return {
            cityInfo: cityNameResult
        };
    }
    testSupplier(supplierCode) {
        this.loggerService.log(`Api run successfully for Supplier ${supplierCode}.`);
        return `Api run successfully for Supplier ${supplierCode}.`;
    }
};
exports.SupplierRetrievalController = SupplierRetrievalController;
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/gethotels"),
    (0, common_1.UseGuards)(city_code_guard_1.CityCodesGuard),
    (0, swagger_1.ApiBody)({ type: get_city_code_dto_1.GetCityCodeDto }),
    (0, swagger_1.ApiOkResponse)({ description: "List of hotels", type: hotels_dto_1.HotelsDto }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __param(2, (0, common_1.Headers)('accessCode')),
    __param(3, (0, common_1.Headers)('clientCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_city_code_dto_1.GetCityCodeDto, String, String, String]),
    __metadata("design:returntype", Promise)
], SupplierRetrievalController.prototype, "getHotels", null);
__decorate([
    (0, common_1.Post)("getnationalityId"),
    (0, swagger_1.ApiBody)({ type: get_country_code_dto_1.GetCountryCodeDto }),
    (0, swagger_1.ApiOkResponse)({ description: "Nationality data", type: nationality_code_response_dto_1.NationalityCodeResponseDto }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_country_code_dto_1.GetCountryCodeDto, String]),
    __metadata("design:returntype", Promise)
], SupplierRetrievalController.prototype, "getNationality", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("gethoteldetail"),
    (0, swagger_1.ApiBody)({ type: get_hotel_code_dto_1.GetHotelCodeDto }),
    (0, swagger_1.ApiOkResponse)({ description: "Hotel details", type: hotel_dto_1.HotelDto }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __param(2, (0, common_1.Res)()),
    __param(3, (0, common_1.Headers)('accessCode')),
    __param(4, (0, common_1.Headers)('clientCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_hotel_code_dto_1.GetHotelCodeDto, String, Object, String, String]),
    __metadata("design:returntype", Promise)
], SupplierRetrievalController.prototype, "getHotelDetail", null);
__decorate([
    (0, common_1.Post)("getcitycode"),
    (0, swagger_1.ApiBody)({ type: get_city_name_dto_1.GetCityNameDto }),
    (0, swagger_1.ApiOkResponse)({ description: "City code data", type: city_code_response_dto_1.CityCodeResponseDto }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_city_name_dto_1.GetCityNameDto, String]),
    __metadata("design:returntype", Promise)
], SupplierRetrievalController.prototype, "getCityCode", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/gethotelscode"),
    (0, common_1.UseGuards)(city_code_guard_1.CityCodesGuard),
    (0, swagger_1.ApiBody)({ type: get_city_code_dto_1.GetCityCodeDto }),
    (0, swagger_1.ApiOkResponse)({ description: "List of hotels Code", type: [hotels_code_response_dto_1.HotelsCodeResponseDto] }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __param(2, (0, common_1.Headers)("accessCode")),
    __param(3, (0, common_1.Headers)('clientCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_city_code_dto_1.GetCityCodeDto, String, String, String]),
    __metadata("design:returntype", Promise)
], SupplierRetrievalController.prototype, "getHotelsCode", null);
__decorate([
    (0, common_1.Post)("getcityinfo"),
    (0, swagger_1.ApiBody)({ type: get_country_code_dto_1.GetCountryCodeDto }),
    (0, swagger_1.ApiOkResponse)({ description: "City Data", type: city_info_response_dto_1.CityInfoResponseDto }),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('supplierCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_country_code_dto_1.GetCountryCodeDto, String]),
    __metadata("design:returntype", Promise)
], SupplierRetrievalController.prototype, "getCityInfo", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, common_1.Post)("testSupplier"),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Headers)('supplierCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", String)
], SupplierRetrievalController.prototype, "testSupplier", null);
exports.SupplierRetrievalController = SupplierRetrievalController = __decorate([
    (0, swagger_1.ApiTags)("Retrieval"),
    (0, common_1.UseGuards)(supplier_code_guard_1.SupplierCodeGuard),
    (0, common_1.Controller)("/api/v1/content/retrieval"),
    __metadata("design:paramtypes", [logger_service_1.LoggerService,
        retrieval_service_1.RfoxRetrievalService,
        retrieval_service_2.GteRetrievalService,
        retrieval_service_3.LokaRetrievalService,
        retrieval_services_1.TbohRetrievalService,
        retrieval_service_4.RthwkRetrievalService,
        retrieval_services_3.TgRetrievalService,
        retrieval_services_2.TmkRetrievalService,
        retrieval_service_5.MgbRetrievalService])
], SupplierRetrievalController);
//# sourceMappingURL=supplier-retrieval.controller.js.map