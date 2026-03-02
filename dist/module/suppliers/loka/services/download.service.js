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
exports.LokaDownloadService = void 0;
const logger_service_1 = require("../../../../shared/logger/logger.service");
const common_1 = require("@nestjs/common");
const app_constants_1 = require("../../../../common/constants/app.constants");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const token_service_1 = require("./token.service");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
let LokaDownloadService = class LokaDownloadService {
    databaseService;
    loggerService;
    tokenService;
    constructor(databaseService, loggerService, tokenService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.tokenService = tokenService;
    }
    async downloadHotel(supplierCode, signal) {
        this.loggerService.log(`Starting download process for supplierCode: ${supplierCode}`);
        try {
            const CountryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const HotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const lokaConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            if (!lokaConfigDoc || !lokaConfigDoc.HOTEL_DOWNLOAD_URL || !lokaConfigDoc.HOTEL_DOWNLOAD_LIMIT) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const supplierHotelApi = lokaConfigDoc.HOTEL_DOWNLOAD_URL;
            const limit = lokaConfigDoc.HOTEL_DOWNLOAD_LIMIT;
            if (signal.aborted) {
                this.loggerService.warn('Download aborted before fetching countries.');
                return { success: false, message: 'Request aborted by client' };
            }
            const countries = await CountryModel.find({}).sort({ countryCode: 1 });
            if (!countries.length) {
                this.loggerService.log(`No countries found in country DB`);
                return {
                    success: true,
                    message: 'No countries found in the country database',
                };
            }
            this.loggerService.log(`Total countries to process: ${countries.length}`);
            if (signal.aborted) {
                this.loggerService.warn('Download aborted before fetching token.');
                return { success: false, message: 'Request aborted by client' };
            }
            const authToken = await this.tokenService.fetchToken(supplierCode);
            this.loggerService.log(`Token received successfully`);
            const hotelHeader = { Authorization: authToken.access_token };
            let totalHotelsFetched = 0;
            for (const country of countries) {
                if (signal.aborted) {
                    this.loggerService.warn(`Download aborted while processing country: ${country.countryName}: ${country.countryCode}`);
                    return { success: false, message: 'Request aborted by client' };
                }
                const countryCode = country.countryCode.trim();
                const countryName = country.countryName;
                let offset = 0;
                let countryHotelsFetched = 0;
                let hotelsSavedForCountry = false;
                this.loggerService.log(`Processing country: ${countryName}: ${countryCode}`);
                while (true) {
                    if (signal.aborted) {
                        this.loggerService.warn(`Download aborted during Hotel API fetch for ${countryName}: ${countryCode}`);
                        return { success: false, message: 'Request aborted by client' };
                    }
                    const queryString = `countryISO=${countryCode}` +
                        `&language=en` +
                        `&lastUpdatedTime=${country.lastDownloadTime}` +
                        `&offset=${offset}` +
                        `&limit=${limit}` +
                        `&isExtended=true`;
                    const fullhotelUrl = `${supplierHotelApi}?${queryString}`;
                    let hotelData;
                    try {
                        hotelData = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                            url: fullhotelUrl,
                            method: 'GET',
                            headers: hotelHeader,
                            signal,
                        });
                    }
                    catch (error) {
                        if (signal.aborted) {
                            this.loggerService.warn(`Hotel download aborted during API request for ${countryName}: ${countryCode}`);
                            return { success: false, message: 'Request aborted by client' };
                        }
                        if (error.response?.status === 401) {
                            this.loggerService.log(`Token expired during processing, refreshing token...`);
                            const newAuthToken = await this.tokenService.fetchToken(supplierCode);
                            hotelHeader.Authorization = newAuthToken.access_token;
                            hotelData = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: fullhotelUrl,
                                method: 'GET',
                                headers: hotelHeader,
                                signal,
                            });
                        }
                        else {
                            throw error;
                        }
                    }
                    const hotels = hotelData?.data || [];
                    if (!hotels.length) {
                        this.loggerService.warn(`No hotels returned for ${countryName}: ${countryCode}.`);
                        break;
                    }
                    if (signal.aborted) {
                        this.loggerService.warn(`Download aborted before saving hotels for ${countryName}: ${countryCode}`);
                        return { success: false, message: 'Request aborted by client' };
                    }
                    const updatedHotels = hotels
                        .map((hotel) => {
                        hotel.propertyAddress = {
                            ...hotel.propertyAddress,
                            countryName: country.countryName,
                            countryCode: country.countryCode,
                        };
                        return {
                            updateOne: {
                                filter: { propertyId: hotel.propertyId },
                                update: { $set: hotel },
                                upsert: true,
                            },
                        };
                    })
                        .filter(Boolean);
                    if (updatedHotels.length > 0) {
                        const result = await HotelModel.bulkWrite(updatedHotels, { ordered: false });
                        if (result.upsertedCount > 0 || result.modifiedCount > 0) {
                            hotelsSavedForCountry = true;
                        }
                    }
                    countryHotelsFetched += hotels.length;
                    totalHotelsFetched += hotels.length;
                    if (hotels.length < limit)
                        break;
                    offset += limit;
                }
                if (hotelsSavedForCountry) {
                    if (signal.aborted) {
                        this.loggerService.warn(`Download aborted before updating country metadata for ${countryName}: ${countryCode}`);
                        return { success: false, message: 'Request aborted by client' };
                    }
                    await CountryModel.updateOne({ countryCode: countryCode }, {
                        $set: {
                            lastDownloadTime: new Date().toISOString().split('.')[0] + 'Z',
                            IsDownloadable: true,
                        },
                    });
                }
                this.loggerService.log(`Finished ${countryName}: ${countryCode}, Total Hotels: ${countryHotelsFetched}`);
            }
            this.loggerService.log(`Total Hotels saved in database is : ${totalHotelsFetched} `);
            return {
                success: true,
                message: 'Hotel data download completed',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('Hotel download aborted during process.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error in downloadHotel', error.stack);
            return null;
        }
    }
    async downloadCountry(supplierCode) {
        this.loggerService.warn(`This service is not found for supplier : ${supplierCode}`);
        return null;
    }
    async downloadCity(supplierCode) {
        this.loggerService.warn(`This service is not found for supplier : ${supplierCode}`);
        return null;
    }
};
exports.LokaDownloadService = LokaDownloadService;
exports.LokaDownloadService = LokaDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        token_service_1.TokenService])
], LokaDownloadService);
//# sourceMappingURL=download.service.js.map