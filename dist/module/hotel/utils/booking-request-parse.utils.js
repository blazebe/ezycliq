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
exports.BookingRequestParseUtils = void 0;
const logger_service_1 = require("./../../../shared/logger/logger.service");
const common_1 = require("@nestjs/common");
let BookingRequestParseUtils = class BookingRequestParseUtils {
    loggerService;
    constructor(loggerService) {
        this.loggerService = loggerService;
    }
    extractBookingCriteria(commonRequest, supplierCode) {
        const searchCriteria = commonRequest?.Hotels?.Hotel?.SearchCriteria;
        if (!searchCriteria) {
            this.loggerService.warn("Missing search criteria in Common Request Body");
            throw new common_1.HttpException("Missing search criteria in Common Request", common_1.HttpStatus.BAD_REQUEST);
        }
        this.validateRequiredBookingFields(searchCriteria);
        if (supplierCode) {
            this.validateSupplierSpecificFields(commonRequest, supplierCode);
        }
        return searchCriteria;
    }
    validateRequiredBookingFields(searchCriteria) {
        const errors = [];
        const roomList = Array.isArray(searchCriteria?.Rooms?.Room)
            ? searchCriteria.Rooms.Room
            : searchCriteria?.Rooms?.Room
                ? [searchCriteria.Rooms.Room]
                : [];
        if (roomList.length === 0) {
            errors.push("No rooms provided in Rooms.Room");
        }
        else {
            roomList.forEach((room, index) => {
                const occupancy = room?.Occupancy;
                if (!occupancy?.NoAdults) {
                    errors.push(`Missing NoAdults in room[${index}] Occupancy`);
                }
                const noAdults = parseInt(occupancy?.NoAdults || "0", 10);
                const adults = Array.isArray(occupancy?.Adult)
                    ? occupancy.Adult
                    : occupancy?.Adult
                        ? [occupancy.Adult]
                        : [];
                if (adults.length !== noAdults) {
                    errors.push(`Mismatch in room[${index}]: NoAdults is ${noAdults}, but Adult array has ${adults.length}`);
                }
                adults.forEach((adult, adultIndex) => {
                    if (!adult.FirstName) {
                        errors.push(`Missing FirstName for Adult[${adultIndex}] in room[${index}]`);
                    }
                    if (!adult.LastName) {
                        errors.push(`Missing LastName for Adult[${adultIndex}] in room[${index}]`);
                    }
                    if (!adult.ContactCode) {
                        errors.push(`Missing ContactCode for Adult[${adultIndex}] in room[${index}]`);
                    }
                    if (!adult.ContactNumber) {
                        errors.push(`Missing ContactNumber for Adult[${adultIndex}] in room[${index}]`);
                    }
                    if (!adult.Email) {
                        errors.push(`Missing Email for Adult[${adultIndex}] in room[${index}]`);
                    }
                });
                const noChildren = parseInt(occupancy?.NoChildren || "0", 10);
                const childAgesRaw = occupancy?.ChildAges?.ChildAge || [];
                const childAges = Array.isArray(childAgesRaw)
                    ? childAgesRaw
                    : childAgesRaw
                        ? [childAgesRaw]
                        : [];
                if (childAges.length !== noChildren) {
                    errors.push(`Mismatch in room[${index}]: NoChildren is ${noChildren}, but ChildAges has ${childAges.length}`);
                }
            });
        }
        if (errors.length > 0) {
            this.loggerService.warn(`Validation failed: ${errors.join(", ")}`);
            throw new common_1.HttpException(`Required fields missing: ${errors.join(", ")}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    validateSupplierSpecificFields(commonRequest, supplierCode) {
        const errors = [];
        const supplierInfo = commonRequest?.Hotels?.Hotel?.SearchCriteria?.Supplier;
        const bookingInfo = supplierInfo?.bookingInfo;
        if (!supplierInfo) {
            errors.push("Missing Supplier object in SearchCriteria");
        }
        else if (!bookingInfo) {
            errors.push("Missing BookingInfo object object in SearchCriteria");
        }
        else if (supplierCode?.toUpperCase() === "TMK") {
            if (!bookingInfo.SessionId || bookingInfo.SessionId.trim() === "") {
                errors.push("Missing or empty SessionId in BookingInfo for supplier TMK");
            }
            if (!bookingInfo.RateGroupKey || bookingInfo.RateGroupKey.trim() === "") {
                errors.push("Missing or empty RateGroupKey in BookingInfo for supplier TMK");
            }
        }
        if (errors.length > 0) {
            this.loggerService.warn(`Supplier-specific validation failed: ${errors.join(", ")}`);
            throw new common_1.HttpException(`Supplier-specific validation failed: ${errors.join(", ")}`, common_1.HttpStatus.BAD_REQUEST);
        }
    }
};
exports.BookingRequestParseUtils = BookingRequestParseUtils;
exports.BookingRequestParseUtils = BookingRequestParseUtils = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logger_service_1.LoggerService])
], BookingRequestParseUtils);
//# sourceMappingURL=booking-request-parse.utils.js.map