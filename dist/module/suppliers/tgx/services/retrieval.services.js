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
exports.TgRetrievalService = void 0;
const common_1 = require("@nestjs/common");
const app_constants_1 = require("../../../../common/constants/app.constants");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const hotel_response_maper_1 = require("../utils/hotel-response.maper");
const supplier_prefix_service_1 = require("./supplier-prefix.service");
let TgRetrievalService = class TgRetrievalService {
    databaseService;
    loggerService;
    supplierPrefixService;
    constructor(databaseService, loggerService, supplierPrefixService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.supplierPrefixService = supplierPrefixService;
    }
    async getHotels(supplierCode, cityCodes, accessCode, clientCode) {
        try {
            let cityCodesArray = [...cityCodes];
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                this.loggerService.warn(`Access Code is Missing in Headers or Invalid Access Code: ${accessCode}.`);
                throw new common_1.HttpException(`Access Code is Missing in Headers or Invalid Access Code.`, 400);
            }
            this.loggerService.log(`Supplier ${supplierName} is configured on the basis of given Access Code`);
            this.loggerService.log(`Retrieving hotels for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_HOTELS`]);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_CITY`]);
            const resolvedCities = await this.resolveZonesToCities(cityModel, cityCodes);
            if (resolvedCities.length > 0) {
                this.loggerService.log(`Expanded ${cityCodes.length} zone(s) '${cityCodes.join(",")}' into ${resolvedCities.length} CITY codes → ${resolvedCities.join(",")}`);
                cityCodesArray = resolvedCities;
            }
            else {
                this.loggerService.warn(`No CITY codes found for given zones: ${cityCodes}`);
            }
            const hotelsRawData = await hotelModel.find({ 'hotelData.location.closestDestination.code': { $in: cityCodesArray } }, {
                'hotelData.hotelCode': 1,
                'hotelData.hotelName': 1,
                'hotelData.location.address': 1,
                'hotelData.location.closestDestination.code': 1,
                'hotelData.categoryCode': 1,
                'hotelData.location.city': 1,
                'hotelData.location.coordinates.latitude': 1,
                'hotelData.location.coordinates.longitude': 1,
                'hotelData.descriptions': 1,
                'hotelData.allAmenities': 1,
                'hotelData.medias': 1,
                'hotelData.location.zipCode': 1,
            }).sort({ "hotelData.location.closestDestination.code": 1 }).lean();
            if (!hotelsRawData || !hotelsRawData?.length) {
                this.loggerService.warn(`Hotels not found for City Codes: ${cityCodes}`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData?.length} hotels matching city codes : ${cityCodes}`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel.hotelData, true));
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
    async getHotelDetail(supplierCode, hotelCode, accessCode, clientCode) {
        try {
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                this.loggerService.warn(`Access Code is Missing in Headers or Invalid Access Code: ${accessCode}.`);
                throw new common_1.HttpException(`Access Code is Missing in Headers or Invalid Access Code.`, 400);
            }
            this.loggerService.log(`Supplier is configured on the basis of given Access Code`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_HOTELS`]);
            this.loggerService.log(`Retrieving hotel detail for supplier: ${supplierCode}, hotelCode: ${hotelCode}`);
            const hotel = await hotelModel.findOne({ "hotelData.hotelCode": hotelCode }, {
                'hotelData.hotelCode': 1,
                'hotelData.hotelName': 1,
                'hotelData.location.address': 1,
                'hotelData.location.closestDestination.code': 1,
                'hotelData.categoryCode': 1,
                'hotelData.location.city': 1,
                'hotelData.location.coordinates.latitude': 1,
                'hotelData.location.coordinates.longitude': 1,
                'hotelData.descriptions': 1,
                'hotelData.allAmenities': 1,
                'hotelData.medias': 1,
                'hotelData.location.zipCode': 1,
            }).sort({ "hotelData.hotelCode": 1 }).lean();
            if (!hotel) {
                this.loggerService.warn(`Hotel Detail not found for hotelCode: ${hotelCode}`);
                return null;
            }
            this.loggerService.log(`Hotel detail retrieved successfully for hotel code: ${hotelCode}`);
            return (0, hotel_response_maper_1.mapToHotelResponse)(hotel.hotelData);
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Some Error Occured in Get Hotel Detail : : ${error.message}`);
            return null;
        }
    }
    async getHotelsCode(supplierCode, cityCodes, accessCode, clientCode) {
        try {
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                this.loggerService.warn(`Access Code is Missing in Headers or Invalid Access Code: ${accessCode}.`);
                throw new common_1.HttpException(`Access Code is Missing in Headers or Invalid Access Code.`, 400);
            }
            this.loggerService.log(`Supplier is configured on the basis of given Access Code`);
            const trimCityCode = cityCodes.map((code) => code.trim()).map((code) => code);
            let cityCodesArray = [...trimCityCode];
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_CITY`]);
            this.loggerService.log(`Retrieving hotels code for supplier: ${supplierCode}, city codes: ${cityCodes}`);
            const resolvedCities = await this.resolveZonesToCities(cityModel, cityCodes);
            if (resolvedCities.length > 0) {
                this.loggerService.log(`Expanded ${cityCodes.length} zone(s) '${cityCodes.join(",")}' into ${resolvedCities.length} CITY codes → ${resolvedCities.join(",")}`);
                cityCodesArray = resolvedCities;
            }
            else {
                this.loggerService.warn(`No CITY codes found for given zones: ${cityCodes}`);
            }
            const hotelsCodeData = await cityModel.find({ "destinationData.code": { $in: cityCodesArray } }, { hotelCodes: 1, _id: 0 }).sort({ "destinationData.code": 1 }).lean();
            if (!hotelsCodeData || !hotelsCodeData?.length || hotelsCodeData.every(item => Object.keys(item).length === 0)) {
                this.loggerService.warn(`No any Hotels code are present for this City Codes : ${cityCodes}`);
                return null;
            }
            const hotelCodes = [...new Set(hotelsCodeData.flatMap(hotel => hotel.hotelCodes || [])?.map(String))];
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
    async getHotelsByHotelCodes(supplierCode, hotelCodesArray, accessCode, clientCode) {
        try {
            if (!hotelCodesArray || !hotelCodesArray?.length) {
                this.loggerService.warn(`No any hotel codes found to get hotel details.`);
                return null;
            }
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                this.loggerService.warn(`Access Code is Missing in Headers or Invalid Access Code: ${accessCode}.`);
                throw new common_1.HttpException(`Access Code is Missing in Headers or Invalid Access Code.`, 400);
            }
            this.loggerService.log(`Supplier is configured on the basis of given Access Code`);
            this.loggerService.log(`Retrieving hotels detail for supplier: ${supplierCode}`);
            this.loggerService.log(`There are ${hotelCodesArray?.length} hotel codes are found to get the hotels static data.`);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_HOTELS`]);
            const hotelsRawData = await hotelModel.find({ 'hotelData.hotelCode': { $in: hotelCodesArray } }, {
                'hotelData.hotelCode': 1,
                'hotelData.hotelName': 1,
                'hotelData.location.address': 1,
                'hotelData.location.closestDestination.code': 1,
                'hotelData.categoryCode': 1,
                'hotelData.location.city': 1,
                'hotelData.location.coordinates.latitude': 1,
                'hotelData.location.coordinates.longitude': 1,
                'hotelData.descriptions': 1,
                'hotelData.allAmenities': 1,
                'hotelData.medias': 1,
                'hotelData.location.zipCode': 1,
            }).sort({ "hotelData.hotelCode": 1 }).lean();
            if (!hotelsRawData || !hotelsRawData?.length) {
                this.loggerService.warn(`Hotels Deatil not found for these hotel codes`);
                return null;
            }
            this.loggerService.log(`Found ${hotelsRawData?.length} hotels detail matching with hotel codes.`);
            const hotels = hotelsRawData.map((hotel) => (0, hotel_response_maper_1.mapToHotelResponse)(hotel?.hotelData, true));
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
    async resolveZonesToCities(cityModel, initialCodes) {
        let queue = [...initialCodes];
        const visited = new Set();
        const cityResults = new Set();
        while (queue.length > 0) {
            const code = queue.shift();
            if (!code || visited.has(code))
                continue;
            visited.add(code);
            const docs = await cityModel.find({ "destinationData.code": code }, { "destinationData": 1, _id: 0 }).sort({ "destinationData.code": 1 }).lean();
            for (const doc of docs) {
                const data = doc.destinationData;
                if (!data)
                    continue;
                if (data.type === "CITY") {
                    cityResults.add(data.code);
                }
                else if (data.type === "ZONE") {
                    const zoneChildren = data.destinationLeaf || [];
                    queue.push(...zoneChildren);
                }
            }
        }
        return Array.from(cityResults);
    }
};
exports.TgRetrievalService = TgRetrievalService;
exports.TgRetrievalService = TgRetrievalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        supplier_prefix_service_1.SupplierPrefixService])
], TgRetrievalService);
//# sourceMappingURL=retrieval.services.js.map