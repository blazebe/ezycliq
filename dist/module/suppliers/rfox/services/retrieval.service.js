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
exports.RfoxRetrievalService = void 0;
const app_constants_1 = require("../../../../common/constants/app.constants");
const common_1 = require("@nestjs/common");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const hotel_response_maper_1 = require("../utils/hotel-response.maper");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const hotel_detail_response_maper_1 = require("../utils/hotel-detail-response.maper");
let RfoxRetrievalService = class RfoxRetrievalService {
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
                return parseInt(code, 10);
            });
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hotelsRawData = await hotelModel.find({ pkCity: { $in: cityCodeArray } }, {
                pkHotel: 1,
                hotelName: 1,
                pkCity: 1,
                address1: 1,
                hotelRatingId: 1,
                cityName: 1,
                latitude: 1,
                longitude: 1,
                thumbnailPicture: 1,
                hotelBriefDesc: 1,
                'facilityList.facilityname': 1,
                'imageList.imageSource': 1,
                _id: 0
            }).sort({ pkCity: 1 }).lean();
            if (!hotelsRawData || !hotelsRawData?.length) {
                this.loggerService.warn(`Hotels not found for City Codes: ${cityCodes}`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData?.length} hotels matching city codes : ${cityCodes}`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel));
            this.loggerService.log(`Hotels retrieved successfully for city codes:  ${cityCodes}`);
            return hotels;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Some Error Occured in Get Hotels : ${error.message} `);
            return null;
        }
    }
    async getNationality(supplierCode, countryCode) {
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            this.loggerService.log(`Retrieving nationality for supplier: ${supplierCode}, countryCode: ${countryCode}`);
            const nationalityId = await countryModel.findOne({ countryCode: countryCode.toUpperCase() }, { pkNationality: 1, _id: 0 }).sort({ countryCode: 1 }).lean();
            if (!nationalityId) {
                this.loggerService.warn(`Nationality Id not found for countryCode: ${countryCode}`);
                return null;
            }
            this.loggerService.log(`Nationality Id retrieved successfully for country code: ${countryCode}`);
            return nationalityId?.pkNationality;
        }
        catch (error) {
            this.loggerService.error(`Some Error Occured in Get Nationality Id : ${error.message} `);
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
            const hotel = await hotelModel.findOne({ pkHotel: Number(hotelCode) }, {
                pkHotel: 1,
                hotelName: 1,
                pkCity: 1,
                address1: 1,
                hotelRatingId: 1,
                cityName: 1,
                latitude: 1,
                longitude: 1,
                thumbnailPicture: 1,
                hdFullDescription: 1,
                'facilityList.facilityname': 1,
                'imageList.imageSource': 1,
                _id: 0
            }).sort({ pkHotel: 1 }).lean();
            if (!hotel) {
                this.loggerService.warn(`Hotel Detail not found for hotelCode: ${hotelCode}`);
                return null;
            }
            this.loggerService.log(`Hotel detail retrieved successfully for hotel code: ${hotelCode}`);
            return (0, hotel_detail_response_maper_1.mapToHotelDetailResponse)(hotel);
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Some Error Occured in Get Hotel Detail : ${error.message} `);
            return null;
        }
    }
    async getCityCode(supplierCode, cityName) {
        try {
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            this.loggerService.log(`Retrieving city code for supplier: ${supplierCode}, cityName: ${cityName}`);
            const cityCode = await cityModel.findOne({ cityname: { $regex: `^${cityName}$`, $options: "i" }, isActive: true }, { pkCity: 1, _id: 0 }).sort({ cityname: 1 }).lean();
            if (!cityCode) {
                this.loggerService.warn(`City Code not found for city name: ${cityName}`);
                return null;
            }
            this.loggerService.log(`City code retrieved successfully for city name: ${cityName}`);
            return cityCode?.pkCity;
        }
        catch (error) {
            this.loggerService.error(`Some error Occured in Get City Code : ${error.message} `);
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
                return parseInt(code, 10);
            });
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            this.loggerService.log(`Retrieving hotels code for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const hotelsCodeData = await cityModel.find({ pkCity: { $in: cityCodeArray } }, { hotelCodes: 1, _id: 0 }).sort({ pkCity: 1 }).lean();
            if (!hotelsCodeData || !hotelsCodeData?.length || hotelsCodeData.every(item => Object.keys(item).length === 0)) {
                this.loggerService.warn(`No any Hotels code are present for this City Codes : ${cityCodes}`);
                return null;
            }
            const hotelCodes = [...new Set(hotelsCodeData.flatMap(hotel => hotel?.hotelCodes || [])?.map(String))];
            this.loggerService.log(`Found ${hotelCodes.length} hotels code matching city codes ${cityCodes}`);
            this.loggerService.log(`Hotels code retrieved successfully for city code: ${cityCodes}`);
            return hotelCodes;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Some Error Occured in Get Hotels Code : ${error.message} `);
            return null;
        }
    }
    async getHotelsByHotelCodes(supplierCode, hotelCodesArray) {
        try {
            if (!hotelCodesArray || !hotelCodesArray.length) {
                this.loggerService.warn(`No any hotel codes found to get hotel details.`);
                return null;
            }
            this.loggerService.log(`Retrieving hotels detail for supplier: ${supplierCode}`);
            this.loggerService.log(`There are ${hotelCodesArray?.length} hotel codes are found to get the hotels static data.`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hotelsRawData = await hotelModel.find({ pkHotel: { $in: hotelCodesArray } }, {
                pkHotel: 1,
                hotelName: 1,
                pkCity: 1,
                address1: 1,
                hotelRatingId: 1,
                cityName: 1,
                latitude: 1,
                longitude: 1,
                thumbnailPicture: 1,
                hotelBriefDesc: 1,
                'facilityList.facilityname': 1,
                'imageList.imageSource': 1,
                _id: 0
            }).sort({ pkHotel: 1 }).lean();
            if (!hotelsRawData || !hotelsRawData?.length) {
                this.loggerService.warn(`Hotels Deatil not found for these hotel codes`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData.length} hotels detail matching with hotel codes.`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel));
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
    async getCityInfo(supplierCode, countryCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
};
exports.RfoxRetrievalService = RfoxRetrievalService;
exports.RfoxRetrievalService = RfoxRetrievalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], RfoxRetrievalService);
//# sourceMappingURL=retrieval.service.js.map