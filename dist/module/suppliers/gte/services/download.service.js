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
exports.GteDownloadService = void 0;
const common_1 = require("@nestjs/common");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
const normalize_name_utils_1 = require("../../../../common/utils/normalize-name-utils");
let GteDownloadService = class GteDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async downloadCountry(supplierCode, signal) {
        this.loggerService.log(`Starting download process for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download country aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const currentUtcTime = new Date().toISOString();
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const gteConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            if (!gteConfigDoc || !gteConfigDoc.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const supplierCountriesApi = `${gteConfigDoc.DOWNLOAD_BASE_API}countries`;
            this.loggerService.debug(`Supplier countries API URL: ${supplierCountriesApi}`);
            let supplierCountriesApiResponse;
            supplierCountriesApiResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} Countries API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({ url: supplierCountriesApi, method: 'GET', signal }), this.loggerService);
            const countries = supplierCountriesApiResponse?.countries || [];
            this.loggerService.log(`Fetched ${countries.length} countries from GTE countries API.`);
            if (!countries.length) {
                this.loggerService.warn('No country data found from GTE countries API.');
                return {
                    success: true,
                    message: `No country data found from the ${supplierCode} countries API.`,
                };
            }
            const countryData = countries.map(country => ({
                ...country,
                IsDownloaded: false,
                lastDownloadTime: currentUtcTime,
                language: supplierCountriesApiResponse.language,
            }));
            const bulkSaveData = countryData.map(country => ({
                updateOne: {
                    filter: { code: country.code },
                    update: { $set: country },
                    upsert: true,
                }
            }));
            if (signal.aborted) {
                this.loggerService.warn('Saving country data aborted before execution by client');
                return { success: false, message: 'Request aborted by client' };
            }
            const batchStart = Date.now();
            const result = await countryModel.bulkWrite(bulkSaveData, { ordered: false });
            const batchDuration = Date.now() - batchStart;
            this.loggerService.log(`Countries database operation completed: inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, total processed: ${countryData.length}.`);
            this.loggerService.log(`Countries database operation completed in ${batchDuration} ms.`);
            return {
                success: true,
                message: 'Country data download process completed successfully',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('Aborted during fetch or saving countries data.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during country data download', error.stack);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async downloadCity(supplierCode, signal) {
        this.loggerService.log(`Starting city download for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download city aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const gteConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!gteConfigDoc || !commonConfigDoc || !gteConfigDoc.DOWNLOAD_BASE_API || !commonConfigDoc.SAVED_CITY_BATCH_SIZE) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const savedCityBatchSize = commonConfigDoc.SAVED_CITY_BATCH_SIZE;
            const supplierCitiesApi = `${gteConfigDoc.DOWNLOAD_BASE_API}destinations`;
            this.loggerService.debug(`Supplier cities API URL: ${supplierCitiesApi}`);
            let supplierCityApiResponse;
            supplierCityApiResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} Cities API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({ url: supplierCitiesApi, method: 'GET', signal }), this.loggerService);
            const citiesData = supplierCityApiResponse?.destinations || [];
            this.loggerService.log(`Fetched ${citiesData.length} cities from GTE city API.`);
            if (!citiesData.length) {
                this.loggerService.warn('No cities data found from GTE API.');
                return {
                    success: true,
                    message: `No cities data found from the ${supplierCode} API.`,
                };
            }
            const cityData = citiesData.map(city => {
                const normalizedCityName = typeof city.city_name === 'string' ? (0, normalize_name_utils_1.normalizeText)(city.city_name) : city.city_name;
                return {
                    ...city,
                    city_name: normalizedCityName,
                    lastDownload: new Date().toISOString(),
                    language: supplierCityApiResponse.language,
                };
            });
            const batches = (0, batch_utils_1.batchdata)(cityData, savedCityBatchSize);
            for (let i = 0; i < batches.length; i++) {
                if (signal.aborted) {
                    this.loggerService.warn(`City download aborted during saving cities data batch: ${i + 1}`);
                    return { success: false, message: 'Request aborted by client' };
                }
                const batch = batches[i];
                const bulkSaveData = batch.map(city => ({
                    updateOne: {
                        filter: { code: city.code },
                        update: { $set: city },
                        upsert: true,
                    }
                }));
                const batchStart = Date.now();
                await cityModel.bulkWrite(bulkSaveData, { ordered: false });
                const batchDuration = Date.now() - batchStart;
                this.loggerService.log(`Saved batch ${i + 1} of ${batches.length} (${bulkSaveData.length} cities) completed.`);
                this.loggerService.log(`Countries database operation completed in ${batchDuration} ms.`);
            }
            this.loggerService.log('All city database operations completed successfully.');
            return {
                success: true,
                message: 'City data download process completed successfully.',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('City download aborted during fetching and saving cities data.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during city data download', error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async downloadHotel(supplierCode, signal) {
        this.loggerService.log(`Starting hotel download for supplier: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download Hotel aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const gteConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!gteConfigDoc ||
                !commonConfigDoc ||
                !gteConfigDoc.DOWNLOAD_BASE_API ||
                !commonConfigDoc.CITY_BATCH_SIZE ||
                !commonConfigDoc.API_REQUEST_TIMEOUT_MIN ||
                !commonConfigDoc.HOTEL_CODE_BATCH_SIZE) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, gteConfigDoc, commonConfigDoc, signal);
            if (signal.aborted) {
                this.loggerService.warn('Hotel download aborted by client');
                return { success: false, message: 'Request aborted by client' };
            }
            if (result) {
                this.loggerService.log(`--- Hotel download completed successfully for supplier: ${supplierCode} ---`);
                return {
                    success: true,
                    message: 'Hotel details download process completed successfully',
                };
            }
            else {
                this.loggerService.log(`No hotel data found for supplier: ${supplierCode}`);
                return {
                    success: true,
                    message: `No hotel data found from the ${supplierCode} API.`,
                };
            }
        }
        catch (error) {
            if (signal.aborted || error.name === 'AbortError') {
                this.loggerService.warn('Hotel download aborted during fetching and saving the hotel data.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during hotel details data download', error.stack);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async processDownloadHotel(countryModel, cityModel, hotelModel, gteConfigDoc, commonConfigDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const currentUtcTime = new Date().toISOString();
        let success = true;
        try {
            const countriesToProcess = await countryModel.find({ IsDownloaded: false }, { code: 1, _id: 0 }).sort({ code: 1 });
            this.loggerService.log(`Number of countries to download: ${countriesToProcess.length}`);
            if (!countriesToProcess.length) {
                this.loggerService.log('No countries found to download process.');
                return false;
            }
            for (const { code } of countriesToProcess) {
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted during process country code');
                    return false;
                }
                this.loggerService.log(`--- Processing country: ${code} ---`);
                this.loggerService.log(`--- Starting fetching hotel codes for country: ${code} ---`);
                const cities = await cityModel.find({ country_code: code }).sort({ city_name: 1 });
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after fetching cities');
                    return false;
                }
                if (!cities.length) {
                    this.loggerService.log(`No cities found for country ${code}.`);
                    await countryModel.updateOne({ code }, {
                        $set: {
                            IsDownloaded: true,
                            lastDownloadTime: currentUtcTime,
                        },
                    });
                    this.loggerService.log(`Updated IsDownloaded and lastDownloadTime for country: ${code}.`);
                    continue;
                }
                const cityBatches = (0, batch_utils_1.batchdata)(cities, commonConfigDoc.CITY_BATCH_SIZE);
                for (let i = 0; i < cityBatches.length; i++) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel download aborted during process city batch.');
                        return false;
                    }
                    const cityBatch = cityBatches[i];
                    const results = await Promise.allSettled(cityBatch.map(async (city) => {
                        if (signal.aborted) {
                            this.loggerService.warn('Hotel download aborted before fetching hotel codes');
                            return { city, hotelCodes: [] };
                        }
                        try {
                            const supplierHotelApi = `${gteConfigDoc.DOWNLOAD_BASE_API}hotels`;
                            const supplierHotelApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Codes API for city ${city.city_name} : ${city.code}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: supplierHotelApi,
                                method: 'POST',
                                data: { destination: city.code },
                                timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelCodes = supplierHotelApiResponse?.hotels?.map(h => h.code) || [];
                            return { city, hotelCodes };
                        }
                        catch (err) {
                            this.loggerService.error(`Error fetching hotel codes for city ${city.city_name} - ${city.code}: ${err.message}`);
                            return { city, hotelCodes: [] };
                        }
                    }));
                    const bulkOps = results
                        .filter(r => r.status === 'fulfilled')
                        .map((r) => ({
                        updateOne: {
                            filter: { code: r.value.city.code },
                            update: { $set: { hotelCodes: r.value.hotelCodes } },
                            upsert: true,
                        },
                    }));
                    const batchStart = Date.now();
                    if (bulkOps.length > 0) {
                        await cityModel.bulkWrite(bulkOps, { ordered: false });
                        const batchDuration = Date.now() - batchStart;
                        this.loggerService.log(`Bulk upsert ${bulkOps.length} city for hotelCodes completed in ${batchDuration} ms.`);
                    }
                    results.forEach((result, idx) => {
                        if (result.status === 'rejected') {
                            const city = cityBatch[idx];
                            this.loggerService.error(`Error processing city ${city.city_name} - ${city.code}: ${result.reason.message || result.reason}`);
                            success = false;
                        }
                    });
                }
                this.loggerService.log(`--- Finished fetching hotel codes for country: ${code} ---`);
                const hotelDetailsSuccess = await this.processHotelDetailsForCountry(code, cityModel, hotelModel, gteConfigDoc, commonConfigDoc, signal);
                if (!hotelDetailsSuccess) {
                    this.loggerService.warn(`Some hotel details failed for country ${code}`);
                    success = false;
                }
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after processing for hotel details');
                    return false;
                }
                await countryModel.updateOne({ code }, {
                    $set: {
                        IsDownloaded: true,
                        lastDownloadTime: new Date().toISOString(),
                    },
                });
                this.loggerService.log(`Updated IsDownloaded and lastDownloadTime for country: ${code}`);
            }
            this.loggerService.log('--- Finished processing all countries. ---');
            return success;
        }
        catch (error) {
            if (error.name === 'AbortError' || signal.aborted) {
                this.loggerService.warn('Hotel download aborted due to abort in processDownloadHotel by client.');
                return false;
            }
            this.loggerService.error(`Error in processDownloadHotel: ${error.message}`);
            return false;
        }
    }
    async processHotelDetailsForCountry(countryCode, cityModel, hotelModel, gteConfigDoc, commonConfigDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            this.loggerService.log(` --- Starting processing hotel details for country ${countryCode} --- `);
            const citiesWithHotelCodes = await cityModel.find({ country_code: countryCode }).sort({ city_name: 1 });
            let allBatchesSuccessful = true;
            if (signal.aborted) {
                this.loggerService.warn('Hotel details download aborted after fetching cities with hotel codes');
                return false;
            }
            for (const city of citiesWithHotelCodes) {
                if (signal.aborted) {
                    this.loggerService.warn('Hotel details download aborted during processing hotel codes');
                    return false;
                }
                if (!Array.isArray(city.hotelCodes) || city.hotelCodes.length === 0) {
                    this.loggerService.log(`No hotel codes found for city ${city.city_name} (${city.code}) - skipping.`);
                    continue;
                }
                const hotelCodesBatches = (0, batch_utils_1.batchdata)(city.hotelCodes, commonConfigDoc.HOTEL_CODE_BATCH_SIZE);
                for (let i = 0; i < hotelCodesBatches.length; i++) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel details download aborted during hotel code batch.');
                        return false;
                    }
                    const batch = hotelCodesBatches[i];
                    const batchResults = await Promise.allSettled(batch.map(async (hotelCode) => {
                        if (signal.aborted) {
                            this.loggerService.warn('Hotel details download aborted before fetching hotel details.');
                            return null;
                        }
                        try {
                            const supplierHotelDetailsApi = `${gteConfigDoc.DOWNLOAD_BASE_API}hotelDetails`;
                            const supplierHotelDetailsApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Details API for hotel ${hotelCode} from city: ${city.city_name}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: supplierHotelDetailsApi,
                                method: 'POST',
                                data: { hotel_id: hotelCode },
                                timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelDetails = supplierHotelDetailsApiResponse?.hotels || null;
                            if (hotelDetails) {
                                const normalize = (h) => {
                                    if (h && typeof h === 'object') {
                                        if (typeof h.city_name === 'string')
                                            h.city_name = h.city_name.trim() ? (0, normalize_name_utils_1.normalizeText)(h.city_name) : h.city_name;
                                        if (typeof h.hotel_name === 'string')
                                            h.hotel_name = h.hotel_name.trim() ? (0, normalize_name_utils_1.normalizeText)(h.hotel_name) : h.hotel_name;
                                        return h;
                                    }
                                    return h;
                                };
                                const normalizedHotels = Array.isArray(hotelDetails)
                                    ? hotelDetails.map((hd) => normalize(hd))
                                    : [normalize(hotelDetails)];
                                return normalizedHotels;
                            }
                            return null;
                        }
                        catch (err) {
                            this.loggerService.error(`Error processing hotel ${hotelCode}: ${err.message}`);
                            return null;
                        }
                    }));
                    const bulkOps = batchResults
                        .filter(r => r.status === 'fulfilled' && r.value)
                        .flatMap((r) => {
                        const hotels = Array.isArray(r.value) ? r.value : [r.value];
                        return hotels.map((hotel) => ({
                            updateOne: {
                                filter: { code: hotel.code },
                                update: { $set: hotel },
                                upsert: true,
                            },
                        }));
                    });
                    const batchStart = Date.now();
                    if (bulkOps.length > 0) {
                        await hotelModel.bulkWrite(bulkOps, { ordered: false });
                        const batchDuration = Date.now() - batchStart;
                        this.loggerService.log(`Bulk upsert ${bulkOps.length} hotel details for city ${city.city_name} completed in ${batchDuration} ms.`);
                    }
                    batchResults.forEach(result => {
                        if (result.status === 'rejected' || result.value === null) {
                            allBatchesSuccessful = false;
                        }
                    });
                }
                if (allBatchesSuccessful) {
                    await cityModel.updateOne({ code: city.code }, { $set: { lastDownload: new Date().toISOString() } });
                }
            }
            if (signal.aborted) {
                this.loggerService.warn('Hotel details download aborted after city update');
                return false;
            }
            this.loggerService.log(` --- Finished processing hotel details for country ${countryCode} --- `);
            return allBatchesSuccessful;
        }
        catch (error) {
            if (error.name === 'AbortError' || signal.aborted) {
                this.loggerService.warn('Hotel details download aborted due to abort error in processHotelDetailsForCountry');
                return false;
            }
            this.loggerService.error(`Error in processHotelDetailsForCountry: ${error.message}`);
            return false;
        }
    }
};
exports.GteDownloadService = GteDownloadService;
exports.GteDownloadService = GteDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], GteDownloadService);
//# sourceMappingURL=download.service.js.map