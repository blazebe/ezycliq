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
exports.HotelController = void 0;
const hotel_request_dto_1 = require("./../dto/hotel-request.dto");
const supplier_code_guard_1 = require("./../../../common/guards/supplier-code.guard");
const client_code_guard_1 = require("./../../../common/guards/client-code.guard");
const logger_service_1 = require("./../../../shared/logger/logger.service");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const search_request_parse_utils_1 = require("./../utils/search-request-parse.utils");
const booking_flow_service_1 = require("./../../suppliers/loka/services/booking-flow.service");
const booking_flow_service_2 = require("./../../suppliers/tboh/services/booking-flow.service");
const booking_flow_service_3 = require("./../../suppliers/rthwk/services/booking-flow.service");
const booking_flow_service_4 = require("./../../suppliers/gte/services/booking-flow.service");
const booking_flow_service_5 = require("./../../suppliers/tmk/services/booking-flow.service");
const booking_request_parse_utils_1 = require("./../utils/booking-request-parse.utils");
const booking_flow_service_6 = require("../../suppliers/tgx/services/booking-flow.service");
const booking_flow_service_7 = require("./../../suppliers/mgb/services/booking-flow.service");
let HotelController = class HotelController {
    loggerService;
    searchRequestParseUtils;
    bookingRequestParseUtils;
    gteBookingFlowService;
    lokaBookingFlowService;
    tbohBookingFlowService;
    rthwkBookingFlowService;
    tgBookingFlowService;
    tmkBookingFlowService;
    mgbBookingFlowService;
    constructor(loggerService, searchRequestParseUtils, bookingRequestParseUtils, gteBookingFlowService, lokaBookingFlowService, tbohBookingFlowService, rthwkBookingFlowService, tgBookingFlowService, tmkBookingFlowService, mgbBookingFlowService) {
        this.loggerService = loggerService;
        this.searchRequestParseUtils = searchRequestParseUtils;
        this.bookingRequestParseUtils = bookingRequestParseUtils;
        this.gteBookingFlowService = gteBookingFlowService;
        this.lokaBookingFlowService = lokaBookingFlowService;
        this.tbohBookingFlowService = tbohBookingFlowService;
        this.rthwkBookingFlowService = rthwkBookingFlowService;
        this.tgBookingFlowService = tgBookingFlowService;
        this.tmkBookingFlowService = tmkBookingFlowService;
        this.mgbBookingFlowService = mgbBookingFlowService;
    }
    getSupplierService(supplierCode) {
        const code = supplierCode.toLowerCase();
        switch (code) {
            case "gte":
                return this.gteBookingFlowService;
            case "loka":
                return this.lokaBookingFlowService;
            case "tboh":
                return this.tbohBookingFlowService;
            case "rthwk":
                return this.rthwkBookingFlowService;
            case "tg":
                return this.tgBookingFlowService;
            case "tmk":
                return this.tmkBookingFlowService;
            case "mgb":
                return this.mgbBookingFlowService;
            default:
                this.loggerService.warn(`Services not defined for supplier: ${supplierCode}`);
                throw new common_1.HttpException(`Services not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async hotelSearch(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Search Request is missing in request body");
            throw new common_1.HttpException("Search Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        this.loggerService.log(`Search Common Request: `, { ...commonRequest, Hotels: { ...commonRequest.Hotels, Hotel: { ...commonRequest.Hotels.Hotel, SearchCriteria: { ...commonRequest.Hotels.Hotel.SearchCriteria, Supplier: { ...commonRequest.Hotels.Hotel.SearchCriteria.Supplier, Credentials: {} } } } } });
        const searchCriteria = this.searchRequestParseUtils.extractSearchCriteria(commonRequest);
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "search") {
            this.loggerService.warn(`Common Request is Not valid or Type of Common Request is not Search.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelSearchResponse = await supplierService.hotelSearch(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Search Process completed.`);
        return {
            hotels: hotelSearchResponse
        };
    }
    async hotelReview(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Review Request is missing in request body");
            throw new common_1.HttpException("Review Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        const searchCriteria = this.searchRequestParseUtils.extractSearchCriteria(commonRequest);
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "review") {
            this.loggerService.warn(`Common Request is Not valid or Type of Common Request is not Review.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelReviewResponse = await supplierService.hotelReview(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Review Process completed.`);
        return {
            hotels: hotelReviewResponse
        };
    }
    async hotelPreBooking(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Common Request is missing in request body");
            throw new common_1.HttpException("Common Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        const searchCriteria = commonRequest?.Hotels?.Hotel?.SearchCriteria;
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "prebook") {
            this.loggerService.warn(`Common Request is Not valid or Type of Common Request is not PreBook.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelPreBookingResponse = await supplierService.hotelPreBooking(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Pre-Booking Process completed.`);
        return {
            hotels: hotelPreBookingResponse
        };
    }
    async hotelBooking(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Common Request is missing in request body");
            throw new common_1.HttpException("Common Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        const searchCriteria = this.bookingRequestParseUtils.extractBookingCriteria(commonRequest);
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "booking") {
            this.loggerService.warn(`Common Request is Not valid or Type of Common Request is not Booking.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelBookingResponse = await supplierService.hotelBooking(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Booking Process completed.`);
        return {
            hotels: hotelBookingResponse
        };
    }
    async hotelBookingDetails(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Common Request is missing in request body");
            throw new common_1.HttpException("Common Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        const searchCriteria = commonRequest?.Hotels?.Hotel?.SearchCriteria;
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "bookingdetail") {
            this.loggerService.warn(`Common Request is not valid or Type of Common Request is not BookingDetail.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelBookingDetailsResponse = await supplierService.hotelBookingDetails(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Booking Detail Process completed.`);
        return {
            hotels: hotelBookingDetailsResponse
        };
    }
    async hotelCancellationCharge(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Common Request is missing in request body");
            throw new common_1.HttpException("Common Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        const searchCriteria = commonRequest?.Hotels?.Hotel?.SearchCriteria;
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "cancellationpolicy") {
            this.loggerService.warn(`Common Request is not valid or Type of Common Request is not CancellationPolicy.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelCancellationPolicyResponse = await supplierService.hotelCancellationCharge(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Cancellation Policy Process completed.`);
        return {
            hotels: hotelCancellationPolicyResponse
        };
    }
    async hotelCancellation(commonRequest, supplierCode, clientCode, accessCode) {
        if (!commonRequest) {
            this.loggerService.warn("Common Request is missing in request body");
            throw new common_1.HttpException("Common Request is required.", common_1.HttpStatus.BAD_REQUEST);
        }
        const searchCriteria = commonRequest?.Hotels?.Hotel?.SearchCriteria;
        if (!searchCriteria || !searchCriteria?.Type || searchCriteria?.Type?.toLowerCase() !== "cancel") {
            this.loggerService.warn(`Common Request is not valid or Type of Common Request is not Cancel.`);
            return { hotels: null };
        }
        this.loggerService.log("Extracted Search Criteria from Common Request");
        const supplierService = this.getSupplierService(supplierCode);
        const hotelCancellationResponse = await supplierService.hotelCancellation(searchCriteria, supplierCode, clientCode, accessCode);
        this.loggerService.log(`Hotel Cancellation Process completed.`);
        return {
            hotels: hotelCancellationResponse
        };
    }
};
exports.HotelController = HotelController;
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/availability"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelSearch", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/review"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelReview", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/prebooking"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelPreBooking", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/booking"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelBooking", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, common_1.Post)("/bookingdetail"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelBookingDetails", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/cancellationcharge"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelCancellationCharge", null);
__decorate([
    (0, swagger_1.ApiHeader)({ name: 'supplierCode', description: 'Supplier code', required: true }),
    (0, swagger_1.ApiHeader)({ name: 'accessCode', description: 'Access code', required: false }),
    (0, swagger_1.ApiHeader)({ name: 'clientCode', description: 'Client code', required: false }),
    (0, common_1.Post)("/cancel"),
    (0, swagger_1.ApiBody)({ type: hotel_request_dto_1.HotelRequestDto }),
    (0, swagger_1.ApiOkResponse)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)("supplierCode")),
    __param(2, (0, common_1.Headers)("clientCode")),
    __param(3, (0, common_1.Headers)("accessCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hotel_request_dto_1.HotelRequestDto, String, String, String]),
    __metadata("design:returntype", Promise)
], HotelController.prototype, "hotelCancellation", null);
exports.HotelController = HotelController = __decorate([
    (0, swagger_1.ApiTags)("Booking Flow"),
    (0, common_1.UseGuards)(supplier_code_guard_1.SupplierCodeGuard, client_code_guard_1.ClientCodeGuard),
    (0, common_1.Controller)("/api/v1/hotel"),
    __metadata("design:paramtypes", [logger_service_1.LoggerService,
        search_request_parse_utils_1.SearchRequestParseUtils,
        booking_request_parse_utils_1.BookingRequestParseUtils,
        booking_flow_service_4.GteBookingFlowService,
        booking_flow_service_1.LokaBookingFlowService,
        booking_flow_service_2.TbohBookingFlowService,
        booking_flow_service_3.RthwkBookingFlowService,
        booking_flow_service_6.TgBookingFlowService,
        booking_flow_service_5.TmkBookingFlowService,
        booking_flow_service_7.MgbBookingFlowService])
], HotelController);
//# sourceMappingURL=hotel.controller.js.map