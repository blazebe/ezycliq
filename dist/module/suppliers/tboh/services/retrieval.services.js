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
exports.TbohRetrievalService = void 0;
const common_1 = require("@nestjs/common");
const app_constants_1 = require("../../../../common/constants/app.constants");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const hotel_response_maper_1 = require("../utils/hotel-response.maper");
let TbohRetrievalService = class TbohRetrievalService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async getHotels(supplierCode, cityCodes) {
        try {
            this.loggerService.log(`Retrieving hotels for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const cityCodeArray = cityCodes.map((code) => code.trim()).map((code) => {
                if (!/^\d+$/.test(code)) {
                    this.loggerService.warn(`Invalid city code: ${code}`);
                    throw new common_1.HttpException(`Invalid city code: ${code}`, common_1.HttpStatus.BAD_REQUEST);
                }
                return code;
            });
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hotelsRawData = await hotelModel.find({ CityId: { $in: cityCodeArray } }, {
                HotelCode: 1,
                HotelName: 1,
                Address: 1,
                CityId: 1,
                HotelRating: 1,
                CityName: 1,
                Map: 1,
                Description: 1,
                HotelFacilities: 1,
                Images: 1,
                PinCode: 1
            }).sort({ CityId: 1 }).lean();
            if (!hotelsRawData || !hotelsRawData?.length) {
                this.loggerService.warn(`Hotels not found for City Codes: ${cityCodes}`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData?.length} hotels matching city codes : ${cityCodes}`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel, true));
            this.loggerService.log(`Hotels retrieved successfully for city codes:  ${cityCodes}`);
            return hotels;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(` Some Error Occured in Get Hotels : ${error.message} `);
            return null;
        }
    }
    async getHotelDetail(supplierCode, hotelCode) {
        try {
            if (!/^\d+$/.test(hotelCode)) {
                this.loggerService.warn(`Invalid Hotel Code: ${hotelCode}`);
                throw new common_1.HttpException(`Invalid Hotel Code: ${hotelCode}`, common_1.HttpStatus.BAD_REQUEST);
            }
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            this.loggerService.log(`Retrieving hotel detail for supplier: ${supplierCode}, hotelCode: ${hotelCode}`);
            const hotel = await hotelModel.findOne({ HotelCode: hotelCode }, {
                HotelCode: 1,
                HotelName: 1,
                Address: 1,
                CityId: 1,
                HotelRating: 1,
                CityName: 1,
                Map: 1,
                Description: 1,
                HotelFacilities: 1,
                Images: 1,
                PinCode: 1
            }).sort({ HotelCode: 1 }).lean();
            if (!hotel) {
                this.loggerService.warn(`Hotel Detail not found for hotelCode: ${hotelCode}`);
                return null;
            }
            this.loggerService.log(`Hotel detail retrieved successfully for hotel code: ${hotelCode}`);
            return (0, hotel_response_maper_1.mapToHotelResponse)(hotel);
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Some Error Occured in Get Hotel Detail : : ${error.message}`);
            return null;
        }
    }
    async getHotelsCode(supplierCode, cityCodes) {
        try {
            const cityCodeArray = cityCodes.map((code) => code.trim()).map((code) => {
                if (!/^\d+$/.test(code)) {
                    this.loggerService.warn(`Invalid city code: ${code}`);
                    throw new common_1.HttpException(`Invalid city code: ${code}`, common_1.HttpStatus.BAD_REQUEST);
                }
                return code;
            });
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            this.loggerService.log(`Retrieving hotels code for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const hotelsCodeData = await cityModel.find({ Code: { $in: cityCodeArray } }, { hotelCodes: 1, _id: 0 }).sort({ Code: 1 }).lean();
            if (!hotelsCodeData || !hotelsCodeData?.length || hotelsCodeData.every(item => Object.keys(item).length === 0)) {
                this.loggerService.warn(`No any Hotels code are present for this City Codes : ${cityCodes}`);
                return null;
            }
            const hotelCodes = [...new Set(hotelsCodeData.flatMap(hotel => hotel?.hotelCodes || []).map(String))];
            this.loggerService.log(`Found ${hotelCodes.length} hotels code matching city codes ${cityCodes}`);
            this.loggerService.log(`Hotels code retrieved successfully for city code: ${cityCodes}`);
            return hotelCodes;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Internal Server error in Get Hotels Code : ${error.message}`);
            return null;
        }
    }
    async getHotelsByHotelCodes(supplierCode, hotelCodesArray) {
        try {
            if (!hotelCodesArray || !hotelCodesArray?.length) {
                this.loggerService.warn(`No any hotel codes found to get hotel details.`);
                return null;
            }
            this.loggerService.log(`Retrieving hotels detail for supplier: ${supplierCode}`);
            this.loggerService.log(`There are ${hotelCodesArray?.length} hotel codes are found to get the hotels static data.`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hotelsRawData = await hotelModel.find({ HotelCode: { $in: hotelCodesArray } }, {
                HotelCode: 1,
                HotelName: 1,
                Address: 1,
                CityId: 1,
                HotelRating: 1,
                CityName: 1,
                Map: 1,
                Description: 1,
                HotelFacilities: 1,
                Images: 1,
                PinCode: 1
            }).sort({ HotelCode: 1 }).lean();
            if (!hotelsRawData || !hotelsRawData?.length) {
                this.loggerService.warn(`Hotels Deatil not found for these hotel codes`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData.length} hotels detail matching with hotel codes.`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel, true));
            this.loggerService.log(`Hotels retrieved successfully for hotel codes.`);
            return hotels;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Some Error Occured in Get Hotels : ${error.message} `);
            return null;
        }
    }
    async getCityCode(supplierCode, cityName) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async getNationality(supplierCode, countryCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async getCityInfo(supplierCode, countryCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
};
exports.TbohRetrievalService = TbohRetrievalService;
exports.TbohRetrievalService = TbohRetrievalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], TbohRetrievalService);
//# sourceMappingURL=retrieval.services.js.map