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
exports.MgbRetrievalService = void 0;
const common_1 = require("@nestjs/common");
const app_constants_1 = require("../../../../common/constants/app.constants");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const hotel_response_maper_1 = require("../utils/hotel-response.maper");
let MgbRetrievalService = class MgbRetrievalService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async getHotels(supplierCode, cityCodes) {
        try {
            this.loggerService.log(`Retrieving hotels for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hotelsRawData = await hotelModel
                .find({ "address.cityCode": { $in: cityCodes } }, {
                hotelCode: 1,
                name: 1,
                "address.address1": 1,
                "address.address2": 1,
                "address.cityCode": 1,
                "address.countryCode": 1,
                rating: 1,
                "address.cityName": 1,
                geoLocation: 1,
                facilities: 1,
                photo: 1,
                longDescription: 1,
                shortDescription: 1,
                _id: 0,
            }).sort({ "address.cityCode": 1 }).lean();
            if (!hotelsRawData?.length) {
                this.loggerService.warn(`Hotels not found for City Codes: ${cityCodes}`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData?.length} hotels matching city codes: ${cityCodes}`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel, true));
            this.loggerService.log(`Hotels retrieved successfully for city codes: ${cityCodes}`);
            return hotels;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error in getHotels: ${error.message}`);
            return null;
        }
    }
    async getHotelDetail(supplierCode, hotelCode) {
        try {
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            this.loggerService.log(`Retrieving hotel detail for supplier: ${supplierCode}, hotelCode: ${hotelCode}`);
            const hotel = await hotelModel.findOne({ hotelCode }, {
                hotelCode: 1,
                name: 1,
                "address.address1": 1,
                "address.address2": 1,
                "address.cityCode": 1,
                "address.countryCode": 1,
                rating: 1,
                "address.cityName": 1,
                geoLocation: 1,
                facilities: 1,
                photo: 1,
                longDescription: 1,
                shortDescription: 1,
                _id: 0,
            }).sort({ hotelCode: 1 }).lean();
            if (!hotel) {
                this.loggerService.warn(`Hotel detail not found for hotelCode: ${hotelCode}`);
                return null;
            }
            this.loggerService.log(`Hotel detail retrieved successfully for hotel code: ${hotelCode}`);
            return (0, hotel_response_maper_1.mapToHotelResponse)(hotel);
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error in getHotelDetail: ${error.message}`);
            return null;
        }
    }
    async getHotelsCode(supplierCode, cityCodes) {
        try {
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            this.loggerService.log(`Retrieving hotel codes for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const hotelsCodeData = await cityModel
                .find({ code: { $in: cityCodes } }, { hotelCodes: 1, _id: 0 }).sort({ code: 1 })
                .lean();
            if (!hotelsCodeData?.length || hotelsCodeData.every((item) => !item.hotelCodes?.length)) {
                this.loggerService.warn(`No hotel codes found for City Codes: ${cityCodes}`);
                return null;
            }
            const hotelCodes = [...new Set(hotelsCodeData.flatMap(hotel => hotel.hotelCodes || []).map(String))];
            this.loggerService.log(`Found ${hotelCodes.length} hotel codes matching city codes ${cityCodes}`);
            return hotelCodes;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error in getHotelsCode: ${error.message}`);
            return null;
        }
    }
    async getHotelsByHotelCodes(supplierCode, hotelCodesArray) {
        try {
            if (!hotelCodesArray?.length) {
                this.loggerService.warn(`No hotel codes provided.`);
                return null;
            }
            this.loggerService.log(`Retrieving hotels detail for supplier: ${supplierCode}`);
            this.loggerService.log(`Found ${hotelCodesArray.length} hotel codes to retrieve hotel's static data.`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hotelsRawData = await hotelModel.find({ hotelCode: { $in: hotelCodesArray } }, {
                hotelCode: 1,
                name: 1,
                "address.address1": 1,
                "address.address2": 1,
                "address.cityCode": 1,
                "address.countryCode": 1,
                rating: 1,
                "address.cityName": 1,
                geoLocation: 1,
                facilities: 1,
                photo: 1,
                longDescription: 1,
                shortDescription: 1,
                _id: 0,
            }).sort({ hotelCode: 1 }).lean();
            if (!hotelsRawData?.length) {
                this.loggerService.warn(`Hotels not found for the provided hotel codes.`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData.length} hotels matching the given hotel codes.`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel, true));
            this.loggerService.log(`Hotels static data retrieved successfully.`);
            return hotels;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error in getHotelsByHotelCodes: ${error.message}`);
            return null;
        }
    }
    async getCityCode(supplierCode, cityName) {
        this.loggerService.warn(`This method is not defined for supplier: ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
    }
    async getNationality(supplierCode, countryCode) {
        this.loggerService.warn(`This method is not defined for supplier: ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
    }
    async getCityInfo(supplierCode, countryCode) {
        this.loggerService.warn(`This method is not defined for supplier: ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier: ${supplierCode}`, common_1.HttpStatus.BAD_REQUEST);
    }
};
exports.MgbRetrievalService = MgbRetrievalService;
exports.MgbRetrievalService = MgbRetrievalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], MgbRetrievalService);
//# sourceMappingURL=retrieval.service.js.map