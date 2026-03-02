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
exports.TbohDownloadService = void 0;
const common_1 = require("@nestjs/common");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const app_constants_1 = require("../../../../common/constants/app.constants");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const supplier_collection_enum_1 = require("./../../../../shared/database/enum/supplier-collection.enum");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
const normalize_name_utils_1 = require("../../../../common/utils/normalize-name-utils");
let TbohDownloadService = class TbohDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async getEncodedCredentials(username, password) {
        const credentials = username + ':' + password;
        const encoded = Buffer.from(credentials, 'utf-8').toString('base64');
        return 'Basic ' + encoded;
    }
    async downloadCountry(supplierCode, signal, clientCode) {
        this.loggerService.log(`Starting download process for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download country aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const currentUtcTime = new Date().toISOString();
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const tbohConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            if (!tbohConfigDoc || !tbohConfigDoc.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const tbohCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!tbohCredentialsDoc || !tbohCredentialsDoc.DOWNLOAD_USERNAME || !tbohCredentialsDoc.DOWNLOAD_PASSWORD) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            const username = tbohCredentialsDoc.DOWNLOAD_USERNAME;
            const password = tbohCredentialsDoc.DOWNLOAD_PASSWORD;
            const supplierCountriesApi = `${tbohConfigDoc.DOWNLOAD_BASE_API}CountryList`;
            this.loggerService.debug(`Supplier countries API URL: ${supplierCountriesApi}`);
            const authHeader = await this.getEncodedCredentials(username, password);
            if (!authHeader) {
                this.loggerService.warn('Error occur to get the auth header');
                return null;
            }
            const headers = {
                'Content-Type': 'application/json',
                'Accept-Encoding': 'gzip, deflate',
                'Authorization': authHeader,
            };
            let countriesResponse;
            try {
                countriesResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} Countries API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({ url: supplierCountriesApi, method: 'GET', headers, signal }), this.loggerService);
                this.loggerService.log(`Fetched ${countriesResponse.CountryList.length} countries.`);
            }
            catch (error) {
                if (error.name === 'AbortError' || signal.aborted) {
                    this.loggerService.warn('Download country aborted by client during countries data fetch');
                    return { success: false, message: 'Request aborted by client' };
                }
                throw error;
            }
            const countryList = countriesResponse.CountryList || [];
            if (!countryList.length) {
                this.loggerService.warn(`No data found for the countries from the ${supplierCode} API.`);
                return {
                    success: true,
                    message: `No country data found from the ${supplierCode} API.`,
                };
            }
            const updatedCountryData = countryList.map((country) => ({
                updateOne: {
                    filter: { Code: country.Code },
                    update: {
                        $set: {
                            ...country,
                            IsDownloaded: false,
                            lastDownloadTime: currentUtcTime,
                        }
                    },
                    upsert: true,
                },
            }));
            if (signal.aborted) {
                this.loggerService.warn('Aborted before saving data in database by client');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.log(`Starting saving ${updatedCountryData.length} country records to database.`);
            const batchStart = Date.now();
            const result = await countryModel.bulkWrite(updatedCountryData, { ordered: false });
            const batchDuration = Date.now() - batchStart;
            this.loggerService.log(`Countries database operation completed: inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, Total processed: ${updatedCountryData.length}.`);
            this.loggerService.log(`Countries database operation completed in ${batchDuration} ms.`);
            return {
                success: true,
                message: 'Country data download process completed successfully',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn(`Download country aborted during fetching and saving country data for supplier ${supplierCode}`);
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during country data download', error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async downloadCity(supplierCode, signal, clientCode) {
        this.loggerService.log(`Starting city download for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download city aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            const currentUtcTime = new Date().toISOString();
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const tbohConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!tbohConfigDoc || !commonConfigDoc || !tbohConfigDoc.DOWNLOAD_BASE_API || !commonConfigDoc.API_REQUEST_TIMEOUT_MIN) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const tbohCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!tbohCredentialsDoc || !tbohCredentialsDoc.DOWNLOAD_USERNAME || !tbohCredentialsDoc.DOWNLOAD_PASSWORD) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            const username = tbohCredentialsDoc.DOWNLOAD_USERNAME;
            const password = tbohCredentialsDoc.DOWNLOAD_PASSWORD;
            const countries = await countryModel.find({ IsDownloaded: false }, { Code: 1, _id: 0 }).sort({ Code: 1 });
            this.loggerService.log(`Fetched ${countries.length} countries from Database`);
            if (!countries.length) {
                this.loggerService.warn('No countries found in the database.');
                return {
                    success: true,
                    message: `No country data found from the database.`,
                };
            }
            if (signal.aborted) {
                this.loggerService.warn('City download aborted before downloading city data');
                return { success: false, message: 'Request aborted by client' };
            }
            for (const { Code } of countries) {
                this.loggerService.log(`Starting city download for countryCode: ${Code}`);
                if (signal.aborted) {
                    this.loggerService.warn('City download aborted during downloading city data');
                    return { success: false, message: 'Request aborted by client' };
                }
                try {
                    const supplierCityApi = `${tbohConfigDoc.DOWNLOAD_BASE_API}CityList`;
                    const authHeader = await this.getEncodedCredentials(username, password);
                    if (!authHeader) {
                        this.loggerService.warn('Error occur to get the auth header');
                        return null;
                    }
                    const headers = {
                        'Authorization': authHeader,
                        'Content-Type': 'application/json',
                        'Accept-Encoding': 'gzip, deflate',
                    };
                    const data = { CountryCode: Code };
                    let cities;
                    try {
                        cities = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                            url: supplierCityApi,
                            method: 'POST',
                            data,
                            headers,
                            timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                            signal: localController.signal,
                        });
                    }
                    catch (error) {
                        if (error.name === 'AbortError' || signal.aborted) {
                            this.loggerService.warn('City download aborted by client during city data fetch');
                            return { success: false, message: 'Request aborted by client' };
                        }
                        throw error;
                    }
                    const cityList = cities.CityList || [];
                    if (!cityList.length) {
                        this.loggerService.warn(`No cities found for countryCode: ${Code}`);
                        continue;
                    }
                    this.loggerService.log(`Fetched ${cityList.length} cities for countryCode: ${Code}`);
                    if (signal.aborted) {
                        this.loggerService.warn('City download aborted after fetching city data');
                        return { success: false, message: 'Request aborted by client' };
                    }
                    const updatedCityData = cityList.map((city) => {
                        const normalizedName = typeof city.Name === 'string' ? (0, normalize_name_utils_1.normalizeText)(city.Name) : city.Name;
                        return {
                            updateOne: {
                                filter: { Code: city.Code },
                                update: {
                                    $set: {
                                        ...city,
                                        Name: normalizedName,
                                        country_code: Code,
                                        lastDownload: currentUtcTime,
                                    },
                                },
                                upsert: true,
                            },
                        };
                    });
                    if (signal.aborted) {
                        this.loggerService.warn('Aborted before saving data in database by client');
                        return { success: false, message: 'Request aborted by client' };
                    }
                    const batchStart = Date.now();
                    const result = await cityModel.bulkWrite(updatedCityData, { ordered: false });
                    const batchDuration = Date.now() - batchStart;
                    this.loggerService.log(`Saved cities for countryCode: ${Code} - Inserted: ${result.upsertedCount}, Updated: ${result.modifiedCount}, Total processed: ${result.matchedCount} in ${batchDuration} ms.`);
                }
                catch (error) {
                    if (signal.aborted || error.name === 'AbortError') {
                        this.loggerService.warn('City download aborted during city processing due to abort by client');
                        return { success: false, message: 'Request aborted by client' };
                    }
                    this.loggerService.error(`Failed to download cities for countryCode: ${Code}`, error.stack || error.message);
                    continue;
                }
            }
            this.loggerService.log('City data download process completed successfully');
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
        this.loggerService.log(`--- Starting hotel download for supplier: ${supplierCode} ---`);
        const onAbort = () => this.loggerService.warn('Download hotel aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const tbohConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!tbohConfigDoc || !commonConfigDoc || !tbohConfigDoc.DOWNLOAD_BASE_API || !commonConfigDoc.API_REQUEST_TIMEOUT_MIN || !commonConfigDoc.CITY_BATCH_SIZE || !commonConfigDoc.HOTEL_CODE_BATCH_SIZE) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const tbohCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!tbohCredentialsDoc || !tbohCredentialsDoc.DOWNLOAD_USERNAME || !tbohCredentialsDoc.DOWNLOAD_PASSWORD) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            const username = tbohCredentialsDoc.DOWNLOAD_USERNAME;
            const password = tbohCredentialsDoc.DOWNLOAD_PASSWORD;
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, tbohConfigDoc, commonConfigDoc, username, password, signal);
            if (signal.aborted) {
                this.loggerService.warn('Hotel download aborted during processing hotel details');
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
                this.loggerService.log('No data found for the hotel details.');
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
            this.loggerService.error('Error occurred during hotel details data download', error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async processDownloadHotel(countryModel, cityModel, hotelModel, tbohConfigDoc, commonConfigDoc, username, password, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const currentUtcTime = new Date().toISOString();
        let success = true;
        try {
            const countriesToProcess = await countryModel.find({ IsDownloaded: false }, { Code: 1, _id: 0 }).sort({ Code: 1 });
            this.loggerService.log(`Number of countries to download: ${countriesToProcess.length}`);
            if (!countriesToProcess.length) {
                this.loggerService.log('No countries found to download process.');
                return false;
            }
            for (const country of countriesToProcess) {
                const countryCode = country.Code;
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted during process country code.');
                    return false;
                }
                this.loggerService.log(`--- Processing country: ${countryCode} ---`);
                this.loggerService.log(`Start processing hotel codes for country ${countryCode}`);
                const cities = await cityModel.find({ country_code: countryCode }).sort({ Name: 1 });
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after fetching cities');
                    return false;
                }
                if (!cities.length) {
                    this.loggerService.log(`No cities found for country ${countryCode}.`);
                    await countryModel.updateOne({ Code: countryCode }, {
                        $set: {
                            IsDownloaded: true,
                            lastDownloadTime: currentUtcTime
                        }
                    });
                    this.loggerService.log(`Updated IsDownloaded and updated lastDownloadTime for country: ${countryCode}.`);
                    continue;
                }
                const cityBatches = (0, batch_utils_1.batchdata)(cities, commonConfigDoc.CITY_BATCH_SIZE);
                for (const cityBatch of cityBatches) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel download aborted during processing city batch.');
                        return false;
                    }
                    const cityResults = await Promise.allSettled(cityBatch.map(async (city) => {
                        if (signal.aborted) {
                            this.loggerService.warn('Hotel download aborted before fetching hotel codes.');
                            return { city, hotelCodes: [] };
                        }
                        try {
                            const supplierHotelApi = `${tbohConfigDoc.DOWNLOAD_BASE_API}TBOHotelCodeList`;
                            const authHeader = await this.getEncodedCredentials(username, password);
                            if (!authHeader) {
                                this.loggerService.warn('Error occurred getting the auth header');
                                return false;
                            }
                            const headers = {
                                'Authorization': authHeader,
                                'Content-Type': 'application/json',
                                'Accept-Encoding': 'gzip, deflate',
                            };
                            const data = {
                                "CityCode": city.Code,
                                "IsDetailedResponse": "true",
                            };
                            const supplierHotelApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Codes API for city ${city.Name} : ${city.Code}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: supplierHotelApi,
                                method: 'POST',
                                data,
                                headers,
                                timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelCodes = supplierHotelApiResponse?.Hotels?.map(hotel => hotel.HotelCode) || [];
                            return { city, hotelCodes };
                        }
                        catch (err) {
                            this.loggerService.warn(`Hotel download aborted during fetch hotel codes for city: ${city.Code}`);
                            return { city, hotelCodes: [] };
                        }
                    }));
                    const bulkOps = cityResults
                        .filter(r => r.status === 'fulfilled')
                        .map((r) => ({
                        updateOne: {
                            filter: { Code: r.value.city.Code },
                            update: { $set: { hotelCodes: r.value.hotelCodes } },
                            upsert: false,
                        },
                    }));
                    const batchStart = Date.now();
                    if (bulkOps.length > 0) {
                        await cityModel.bulkWrite(bulkOps, { ordered: false });
                        const batchDuration = Date.now() - batchStart;
                        this.loggerService.log(`Bulk upsert ${bulkOps.length} city for hotelCodes completed in ${batchDuration} ms.`);
                    }
                    cityResults.forEach((result, idx) => {
                        if (result.status === 'rejected') {
                            const city = cityBatch[idx];
                            this.loggerService.error(`Error processing city ${city.Name} - ${city.Code}: ${result.reason.message || result.reason}`);
                            success = false;
                        }
                    });
                }
                this.loggerService.log(`Finished fetching hotel codes for country: ${countryCode}`);
                const hotelDetailsSuccess = await this.processHotelDetailsForCountry(countryCode, cityModel, hotelModel, tbohConfigDoc, commonConfigDoc, username, password, signal);
                if (!hotelDetailsSuccess) {
                    this.loggerService.warn(`Some hotel details failed for country ${countryCode}`);
                    success = false;
                }
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after hotel details processing');
                    return false;
                }
                await countryModel.updateOne({ Code: countryCode }, {
                    $set: {
                        IsDownloaded: true,
                        lastDownloadTime: new Date().toISOString()
                    },
                });
                this.loggerService.log(`Updated IsDownloaded and lastDownloadTime for country: ${countryCode}`);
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
    async processHotelDetailsForCountry(countryCode, cityModel, hotelModel, tbohConfigDoc, commonConfigDoc, username, password, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            this.loggerService.log(`Starting processing hotel details for country ${countryCode}`);
            const citiesWithHotelCodes = await cityModel.find({ country_code: countryCode }).sort({ Name: 1 });
            if (signal.aborted) {
                this.loggerService.warn('Hotel details download aborted after fetching cities with hotel codes');
                return false;
            }
            let allBatchesSuccessful = true;
            for (const city of citiesWithHotelCodes) {
                if (signal.aborted) {
                    this.loggerService.warn('Hotel details download aborted during processing city.');
                    return false;
                }
                if (!Array.isArray(city.hotelCodes) || city.hotelCodes.length === 0) {
                    this.loggerService.log(`No hotel codes found for city ${city.Name} (${city.Code}) - skipping.`);
                    continue;
                }
                const hotelBatches = (0, batch_utils_1.batchdata)(city.hotelCodes, commonConfigDoc.HOTEL_CODE_BATCH_SIZE);
                for (let i = 0; i < hotelBatches.length; i++) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel details download aborted during batch processing');
                        return false;
                    }
                    const batch = hotelBatches[i];
                    const batchResults = await Promise.allSettled(batch.map(async (hotelCode) => {
                        if (signal.aborted) {
                            this.loggerService.warn('Hotel details download aborted inside batch map');
                            return null;
                        }
                        try {
                            const authHeader = await this.getEncodedCredentials(username, password);
                            if (!authHeader) {
                                this.loggerService.warn('Error occurred getting the auth header');
                                return false;
                            }
                            const headers = {
                                'Content-Type': 'application/json',
                                'Accept-Encoding': 'gzip, deflate',
                                'Authorization': authHeader,
                            };
                            const supplierHoteldetailsResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Details API for hotel ${hotelCode} from city: ${city.Name}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: `${tbohConfigDoc.DOWNLOAD_BASE_API}HotelDetails`,
                                method: 'POST',
                                data: {
                                    "HotelCodes": hotelCode,
                                    "Language": "EN",
                                },
                                headers,
                                timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelDetails = supplierHoteldetailsResponse?.HotelDetails || [];
                            if (hotelDetails) {
                                const normalize = (h) => {
                                    if (h && typeof h === 'object') {
                                        if (typeof h.CityName === 'string')
                                            h.CityName = h.CityName.trim() ? (0, normalize_name_utils_1.normalizeText)(h.CityName) : h.CityName;
                                        if (typeof h.HotelName === 'string')
                                            h.HotelName = h.HotelName.trim() ? (0, normalize_name_utils_1.normalizeText)(h.HotelName) : h.HotelName;
                                        return h;
                                    }
                                    return h;
                                };
                                const normalizedHotels = Array.isArray(hotelDetails)
                                    ? hotelDetails.map((hd) => normalize(hd))
                                    : normalize(hotelDetails);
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
                        .filter(r => r.status === 'fulfilled' && r.value !== null)
                        .flatMap((r) => {
                        if (!Array.isArray(r.value))
                            return [];
                        return r.value
                            .filter((hotel) => {
                            if (!hotel?.HotelCode) {
                                this.loggerService.warn(`Skipping hotel due to missing HotelCode: `, hotel);
                                return false;
                            }
                            return true;
                        })
                            .map((hotel) => ({
                            updateOne: {
                                filter: { HotelCode: hotel.HotelCode },
                                update: { $set: hotel },
                                upsert: true,
                            },
                        }));
                    });
                    const batchStart = Date.now();
                    if (bulkOps.length > 0) {
                        await hotelModel.bulkWrite(bulkOps, { ordered: false });
                        const batchDuration = Date.now() - batchStart;
                        this.loggerService.log(`Bulk upsert ${bulkOps.length} hotel details for city ${city.Name} completed in ${batchDuration} ms.`);
                    }
                    batchResults.forEach(result => {
                        if (result.status === 'rejected' || result.value === null) {
                            allBatchesSuccessful = false;
                        }
                    });
                }
                if (allBatchesSuccessful) {
                    await cityModel.updateOne({ Code: city.Code }, { $set: { lastDownload: new Date().toISOString() } });
                }
            }
            if (signal.aborted) {
                this.loggerService.warn('Hotel details download aborted after city update');
                return false;
            }
            this.loggerService.log(`Finished processing hotel details for country ${countryCode}`);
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
exports.TbohDownloadService = TbohDownloadService;
exports.TbohDownloadService = TbohDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], TbohDownloadService);
//# sourceMappingURL=download.service.js.map