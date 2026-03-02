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
exports.HbDownloadService = void 0;
const common_1 = require("@nestjs/common");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
const xsignature_util_1 = require("../utils/xsignature-util");
const bottleneck_1 = require("bottleneck");
let HbDownloadService = class HbDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    isValidHotelCode(code) {
        return code !== null && code !== undefined;
    }
    supplierLimiter = new bottleneck_1.default({
        minTime: 1000,
        maxConcurrent: 1,
    });
    delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    async downloadCountry(supplierCode, signal, clientCode) {
        const onAbort = () => this.loggerService.warn('Download country aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const hbConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const hbCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            let supplierCountriesApiResponse;
            if (!hbConfigDoc || !hbConfigDoc.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
            }
            if (!hbCredentialsDoc || !hbCredentialsDoc.PASSWORD || !hbCredentialsDoc.APIKEY) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Download Common configs does not Exist for this supplier.`);
                return null;
            }
            const PAGE_SIZE = hbConfigDoc?.COUNTRY_BATCH_SIZE || commonConfigDoc?.COUNTRY_BATCH_SIZE;
            const API_TIMEOUT = hbConfigDoc?.API_REQUEST_TIMEOUT_MIN || commonConfigDoc?.API_REQUEST_TIMEOUT_MIN;
            let from = 1;
            let total = 0;
            let downloaded = 0;
            const apiHeader = {
                'Api-key': `${hbCredentialsDoc.APIKEY}`,
                'X-Signature': `${(0, xsignature_util_1.generateXSignature)(hbCredentialsDoc.APIKEY, hbCredentialsDoc.PASSWORD)}`,
                'Accept': 'application/json',
                'Accept-Encoding': 'gzip',
            };
            do {
                if (signal.aborted) {
                    this.loggerService.warn('Country download aborted.');
                    break;
                }
                const to = from + PAGE_SIZE - 1;
                const supplierCountriesApi = `${hbConfigDoc.DOWNLOAD_BASE_API}` + `hotel-content-api/1.0/locations/countries` + `?fields=all&language=ENG&from=${from}&to=${to}`;
                this.loggerService.debug(`Fetching countries from ${from} to ${to}`);
                supplierCountriesApiResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} countries API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierCountriesApi,
                    method: 'GET',
                    headers: apiHeader,
                    timeout: API_TIMEOUT * 60000,
                    signal,
                }), this.loggerService);
                const countries = supplierCountriesApiResponse?.countries || [];
                if (!Array.isArray(countries) || countries.length === 0) {
                    this.loggerService.warn(`No countries returned for range ${from}-${to}`);
                    break;
                }
                if (total === 0) {
                    total = supplierCountriesApiResponse.total;
                    this.loggerService.log(`Total Countries to download: ${total}`);
                }
                const bulkOps = countries.map((country) => ({
                    updateOne: {
                        filter: { code: country.code },
                        update: {
                            $set: {
                                ...country,
                                IsDownloaded: false,
                                lastDownloadTime: new Date().toISOString(),
                            },
                        },
                        upsert: true,
                    },
                }));
                if (signal.aborted) {
                    this.loggerService.warn('Saving country data aborted by client.');
                    break;
                }
                const batchStart = Date.now();
                const result = await countryModel.bulkWrite(bulkOps, { ordered: false });
                const batchDuration = Date.now() - batchStart;
                downloaded += countries.length;
                this.loggerService.log(`Countries download ${from}-${to} completed | ` +
                    `inserted: ${result.upsertedCount}, ` +
                    `updated: ${result.modifiedCount}, ` +
                    `processed: ${countries.length} | ` +
                    `time: ${batchDuration} ms`);
                from += PAGE_SIZE;
                this.loggerService.log(`Country download completed: ${downloaded}/${total}`);
            } while (total === 0 || from <= total);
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
    async downloadCity(supplierCode, signal, clientCode) {
        let supplierCitiesApiResponse;
        const onAbort = () => this.loggerService.warn('Download city aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hbCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            const hbConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!hbCredentialsDoc || !hbCredentialsDoc.PASSWORD || !hbCredentialsDoc.APIKEY) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!hbConfigDoc || !hbConfigDoc.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const PAGE_SIZE = hbConfigDoc.CITY_BATCH_SIZE || commonConfigDoc.CITY_BATCH_SIZE;
            const API_TIMEOUT = hbConfigDoc?.API_REQUEST_TIMEOUT_MIN || commonConfigDoc?.API_REQUEST_TIMEOUT_MIN;
            const API_DELAY_MS = hbConfigDoc?.DOWNLOAD_API_DELAY_MS || commonConfigDoc?.DOWNLOAD_API_DELAY_MS || 1000;
            let from = 1;
            let total = 0;
            let downloaded = 0;
            const ApiHeader = {
                'Api-key': `${hbCredentialsDoc.APIKEY}`,
                'X-Signature': `${(0, xsignature_util_1.generateXSignature)(hbCredentialsDoc.APIKEY, hbCredentialsDoc.PASSWORD)}`,
                'Accept': 'application/json',
                'Accept-Encoding': 'gzip',
            };
            do {
                if (signal.aborted) {
                    this.loggerService.warn('City download aborted.');
                    break;
                }
                const to = from + PAGE_SIZE - 1;
                const supplierCitiesApi = `${hbConfigDoc.DOWNLOAD_BASE_API}` + `hotel-content-api/1.0/locations/destinations` + `?fields=all&language=ENG&useSecondaryLanguage=false` + `&from=${from}&to=${to}`;
                this.loggerService.debug(`Fetching cities from ${from} to ${to}`);
                supplierCitiesApiResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} cities API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierCitiesApi,
                    method: 'GET',
                    headers: ApiHeader,
                    timeout: API_TIMEOUT * 60000,
                    signal,
                }), this.loggerService);
                if (!supplierCitiesApiResponse || !Array.isArray(supplierCitiesApiResponse.destinations)) {
                    this.loggerService.warn(`Invalid response while fetching cities from ${from} to ${to}`);
                    break;
                }
                if (total === 0) {
                    total = supplierCitiesApiResponse.total;
                    this.loggerService.log(`Total cities to download: ${total}`);
                }
                const bulkOps = supplierCitiesApiResponse.destinations.map((city) => ({
                    updateOne: {
                        filter: { code: city.code },
                        update: {
                            $set: {
                                ...city,
                                IsDownloaded: false,
                                lastDownloadTime: new Date().toISOString(),
                            },
                        },
                        upsert: true,
                    },
                }));
                if (signal.aborted) {
                    this.loggerService.warn('Saving city data aborted before execution by client');
                    break;
                }
                const batchStart = Date.now();
                const result = await cityModel.bulkWrite(bulkOps, { ordered: false });
                const batchDuration = Date.now() - batchStart;
                downloaded += supplierCitiesApiResponse.destinations.length;
                this.loggerService.log(`Cities download ${from}-${to} completed | ` +
                    `inserted: ${result.upsertedCount}, ` +
                    `updated: ${result.modifiedCount}, ` +
                    `processed: ${supplierCitiesApiResponse.destinations.length} | ` +
                    `time: ${batchDuration} ms`);
                this.loggerService.log(`Downloaded ${downloaded}/${total} cities`);
                from += PAGE_SIZE;
                await this.delay(API_DELAY_MS);
            } while (from <= total);
            this.loggerService.log(`City download completed: ${downloaded}/${total}`);
            return {
                success: true,
                message: 'City data download process completed successfully',
            };
        }
        catch (error) {
            if (signal.aborted || error.name === 'AbortError') {
                this.loggerService.warn('City download aborted during exception');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during city data download', error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async downloadHotel(supplierCode, signal, clientCode) {
        const onAbort = () => this.loggerService.warn('Hotel download aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const hbCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            const hbConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!hbCredentialsDoc || !hbCredentialsDoc.PASSWORD || !hbCredentialsDoc.APIKEY) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!hbConfigDoc || !hbConfigDoc.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Download Common Config does not Exist.`);
                return null;
            }
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, hbConfigDoc, commonConfigDoc, hbCredentialsDoc, signal);
            if (signal.aborted) {
                return { success: false, message: 'Request aborted by client' };
            }
            if (result) {
                this.loggerService.log(`--- Hotel download completed successfully for supplier: ${supplierCode} ---`);
                return { success: true, message: 'Hotel details download process completed successfully' };
            }
            else {
                this.loggerService.log('No data found for the hotel details.');
                return { success: true, message: `No hotel data found from the ${supplierCode} API.` };
            }
        }
        catch (error) {
            if (signal.aborted || error.name === 'AbortError') {
                this.loggerService.warn('Hotel download aborted during exception');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during hotel details data download', error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async processDownloadHotel(countryModel, cityModel, hotelModel, hbConfigDoc, commonConfigDoc, hbCredentialsDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const PAGE_SIZE = hbConfigDoc?.HOTEL_CODE_BATCH_SIZE || commonConfigDoc?.HOTEL_CODE_BATCH_SIZE;
        const API_TIMEOUT = hbConfigDoc?.API_REQUEST_TIMEOUT_MIN || commonConfigDoc?.API_REQUEST_TIMEOUT_MIN;
        const API_DELAY_MS = hbConfigDoc?.DOWNLOAD_API_DELAY_MS || commonConfigDoc?.DOWNLOAD_API_DELAY_MS || 1000;
        let supplierHotelCodesApiResponse;
        let from = 1;
        let total = 0;
        let success = true;
        let supplierTotal = 0;
        let totalInsertedInDb = 0;
        try {
            this.loggerService.log('--- Starting hotel code download process ---');
            do {
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted by client');
                    return false;
                }
                const to = from + PAGE_SIZE - 1;
                this.loggerService.log(`Fetching hotels codes from ${from} to ${to}`);
                const supplierHotelCodesApi = `${hbConfigDoc.DOWNLOAD_BASE_API}` + `hotel-content-api/1.0/hotels?fields=all&language=ENG` + `&from=${from}&to=${to}` + `&useSecondaryLanguage=false`;
                supplierHotelCodesApiResponse = await this.supplierLimiter.schedule(() => (0, timming_logger_utils_1.timeExecution)(`Hotel Codes API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierHotelCodesApi,
                    method: 'GET',
                    headers: {
                        'Api-key': hbCredentialsDoc.APIKEY,
                        'X-Signature': (0, xsignature_util_1.generateXSignature)(hbCredentialsDoc.APIKEY, hbCredentialsDoc.PASSWORD),
                        'Accept': 'application/json',
                        'Accept-Encoding': 'gzip',
                    },
                    timeout: API_TIMEOUT * 60000,
                    signal,
                }), this.loggerService));
                if (!supplierHotelCodesApiResponse || !Array.isArray(supplierHotelCodesApiResponse.hotels)) {
                    this.loggerService.warn(`Invalid response for hotels from ${from} to ${to}`);
                    return false;
                }
                if (total === 0) {
                    this.loggerService.log(`Total Hotel Codes to download: ${supplierHotelCodesApiResponse.total}`);
                }
                supplierTotal = supplierHotelCodesApiResponse.total;
                total = supplierTotal;
                const bulkOps = [];
                for (const hotel of supplierHotelCodesApiResponse.hotels) {
                    const hotelCode = hotel?.code;
                    const destinationCode = hotel?.destinationCode;
                    if (!hotelCode || !destinationCode)
                        continue;
                    bulkOps.push({
                        updateOne: {
                            filter: { code: destinationCode },
                            update: { $addToSet: { hotelCodes: String(hotelCode) } },
                            upsert: true,
                        },
                    });
                }
                if (bulkOps.length > 0) {
                    const result = await cityModel.bulkWrite(bulkOps, { ordered: false });
                    totalInsertedInDb += (result.modifiedCount || 0) + (result.upsertedCount || 0);
                    this.loggerService.log(`Inserted hotel codes for ${bulkOps.length} cities.`);
                }
                from = to + 1;
            } while (from <= total);
            this.loggerService.log(`Hotel codes → Inserted in DB: ${totalInsertedInDb} / Given by supplier: ${supplierTotal}`);
            this.loggerService.log('--- Completed hotel code dowload process ---');
            const hotelDetailsSuccess = await this.processHotelDetailsForCountry(countryModel, cityModel, hotelModel, hbConfigDoc, commonConfigDoc, hbCredentialsDoc, signal);
            return hotelDetailsSuccess;
        }
        catch (error) {
            if (signal.aborted || error.name === 'AbortError') {
                this.loggerService.warn('Hotel download aborted by client.');
                return false;
            }
            this.loggerService.error(`Error in processDownloadHotel: ${error.message}`, error.stack);
            return false;
        }
    }
    async processHotelDetailsForCountry(countryModel, cityModel, hotelModel, hbConfigDoc, commonConfigDoc, hbCredentialsDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const countryInvalidHotelCodes = [];
        const countryFailedHotelCodes = [];
        try {
            const hotelcodeBatchSize = hbConfigDoc?.HOTEL_CODE_BATCH_SIZE || commonConfigDoc?.HOTEL_CODE_BATCH_SIZE || 100;
            const API_TIMEOUT = hbConfigDoc?.API_REQUEST_TIMEOUT_MIN || commonConfigDoc?.API_REQUEST_TIMEOUT_MIN;
            const API_DELAY_MS = hbConfigDoc?.DOWNLOAD_API_DELAY_MS || commonConfigDoc?.DOWNLOAD_API_DELAY_MS || 1000;
            const countries = await countryModel.find({ IsDownloaded: false }, { code: 1 }).sort({ code: 1 });
            this.loggerService.log(`Countries to hotel details download: ${countries.length} `);
            if (!countries.length) {
                this.loggerService.log('No countries Founded for  hotel details download');
                return true;
            }
            for (const country of countries) {
                const countryCode = country.code;
                if (signal.aborted) {
                    this.loggerService.warn('Hotel details download aborted during country loop');
                    return false;
                }
                this.loggerService.log(`--- Starting hotel details downlaod for country: ${countryCode} ---`);
                const cities = await cityModel.find({ countryCode, IsDownloaded: false }).sort({ code: 1 });
                if (!cities.length) {
                    this.loggerService.warn(`No cities found for country ${countryCode}`);
                    await countryModel.updateOne({ code: countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: new Date().toISOString() } });
                    continue;
                }
                for (const city of cities) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel details download aborted during city loop');
                        return false;
                    }
                    if (!Array.isArray(city.hotelCodes) || city.hotelCodes.length === 0) {
                        this.loggerService.log(`No hotel codes for city ${city.name?.content || city.code} (${city.code})`);
                        await cityModel.updateOne({ code: city.code }, { $set: { IsDownloaded: true, lastDownloadTime: new Date().toISOString() } });
                        continue;
                    }
                    this.loggerService.log(`Downloading ${city.hotelCodes.length} hotels for city ${city.name?.content || city.code}`);
                    const cityInvalidHotelCodes = [];
                    const cityFailedHotelCodes = [];
                    let citySuccess = true;
                    const hotelBatches = (0, batch_utils_1.batchdata)(city.hotelCodes, hotelcodeBatchSize);
                    for (const batch of hotelBatches) {
                        if (signal.aborted)
                            return false;
                        const validHotelCodes = batch.filter((code) => {
                            if (!this.isValidHotelCode(code)) {
                                cityInvalidHotelCodes.push(code);
                                countryInvalidHotelCodes.push({ country: countryCode, city: city.code, hotelCode: code });
                                return false;
                            }
                            return true;
                        });
                        if (!validHotelCodes.length) {
                            this.loggerService.warn(`No valid hotel codes in batch for city ${city.code}`);
                            continue;
                        }
                        try {
                            const hotelCodesParam = validHotelCodes.join(',');
                            const url = `${hbConfigDoc.DOWNLOAD_BASE_API}` + `hotel-content-api/1.0/hotels/${hotelCodesParam}/details?language=ENG&useSecondaryLanguage=False`;
                            const response = await this.supplierLimiter.schedule(() => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url,
                                method: 'GET',
                                headers: {
                                    'Api-key': hbCredentialsDoc.APIKEY,
                                    'X-Signature': (0, xsignature_util_1.generateXSignature)(hbCredentialsDoc.APIKEY, hbCredentialsDoc.PASSWORD),
                                    'Accept': 'application/json',
                                    'Accept-Encoding': 'gzip',
                                },
                                timeout: API_TIMEOUT * 60000,
                                signal: localController.signal,
                            }));
                            let hotelsArray = [];
                            if (Array.isArray(response.hotels)) {
                                hotelsArray = response.hotels;
                            }
                            else if (response.hotel) {
                                hotelsArray = [response.hotel];
                            }
                            else {
                                this.loggerService.warn(`Hotelbeds returned invalid response for city ${city.code} | hotelCodes=[${hotelCodesParam}]`);
                                validHotelCodes.forEach((code) => {
                                    cityFailedHotelCodes.push(code);
                                    countryFailedHotelCodes.push({ country: countryCode, city: city.code, hotelCode: code });
                                });
                                citySuccess = false;
                                continue;
                            }
                            const returnedHotelsMap = new Map(hotelsArray.map((hotel) => [hotel.code, hotel]));
                            const bulkOps = [];
                            for (const hotelCode of validHotelCodes) {
                                const numericHotelCode = Number(hotelCode);
                                const hotel = returnedHotelsMap.get(numericHotelCode);
                                if (!hotel) {
                                    cityInvalidHotelCodes.push(hotelCode);
                                    countryInvalidHotelCodes.push({ country: countryCode, city: city.code, hotelCode });
                                    continue;
                                }
                                hotel.MID_G = '';
                                hotel.MID_V = '';
                                bulkOps.push({
                                    updateOne: {
                                        filter: { code: hotel.code },
                                        update: { $set: hotel },
                                        upsert: true,
                                    },
                                });
                            }
                            if (bulkOps.length) {
                                await hotelModel.bulkWrite(bulkOps, { ordered: false });
                                this.loggerService.log(`Saved ${bulkOps.length} hotels for city ${city.name?.content || city.code}`);
                            }
                        }
                        catch (err) {
                            this.loggerService.error(`Hotelbeds batch API error for city ${city.code} | hotelCodes=[${validHotelCodes.join(', ')}]`, err);
                            validHotelCodes.forEach((code) => {
                                cityFailedHotelCodes.push(code);
                                countryFailedHotelCodes.push({ country: countryCode, city: city.code, hotelCode: code });
                            });
                            citySuccess = false;
                        }
                    }
                    if (cityInvalidHotelCodes.length > 0) {
                        this.loggerService.warn(`--- City completed: ${city.code} | Invalid hotel codes (${cityInvalidHotelCodes.length}): [${cityInvalidHotelCodes.join(', ')}]`);
                    }
                    if (cityFailedHotelCodes.length > 0) {
                        this.loggerService.warn(`--- City completed: ${city.code} | Failed hotel codes (${cityFailedHotelCodes.length}): [${cityFailedHotelCodes.join(', ')}]`);
                    }
                    if (citySuccess) {
                        await cityModel.updateOne({ _id: city._id }, { $set: { IsDownloaded: true, lastDownloadTime: new Date().toISOString() } });
                        this.loggerService.log(`City completed: ${city.name?.content || city.code}`);
                    }
                }
                await countryModel.updateOne({ code: countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: new Date().toISOString() } });
                this.loggerService.log(`--- Finished hotel details download process for country: ${countryCode} ---`);
            }
            if (countryInvalidHotelCodes.length) {
                const allInvalid = countryInvalidHotelCodes.map((x) => x.hotelCode);
                this.loggerService.warn(`Invalid hotel codes count: ${countryInvalidHotelCodes.length} | Codes: [${allInvalid.join(', ')}]`);
            }
            if (countryFailedHotelCodes.length) {
                const allFailed = countryFailedHotelCodes.map((x) => x.hotelCode);
                this.loggerService.warn(`Failed hotel codes count: ${countryFailedHotelCodes.length} | Codes: [${allFailed.join(', ')}]`);
            }
            return true;
        }
        catch (error) {
            if (signal.aborted || error.name === 'AbortError') {
                this.loggerService.warn('HB hotel details download aborted');
                return false;
            }
            this.loggerService.error(`Error in processHotelDetailsForCountry: ${error.message}`, error.stack);
            return false;
        }
    }
};
exports.HbDownloadService = HbDownloadService;
exports.HbDownloadService = HbDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], HbDownloadService);
//# sourceMappingURL=download.service.js.map