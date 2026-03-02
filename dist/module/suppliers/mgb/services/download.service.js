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
exports.MgbDownloadService = void 0;
const common_1 = require("@nestjs/common");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const app_constants_1 = require("../../../../common/constants/app.constants");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const supplier_collection_enum_1 = require("./../../../../shared/database/enum/supplier-collection.enum");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
const bottleneck_1 = require("bottleneck");
let MgbDownloadService = class MgbDownloadService {
    databaseService;
    loggerService;
    headers = { "Content-Type": "application/json", "Accept-Encoding": "gzip, deflate", "Accept": "application/json" };
    supplierLimiter = new bottleneck_1.default({
        minTime: 1000,
        maxConcurrent: 1,
    });
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async downloadCountry(supplierCode, signal, clientCode) {
        this.loggerService.log(`Starting download process for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn("Download country aborted by client.");
        signal.addEventListener("abort", onAbort, { once: true });
        try {
            const currentUtcTime = new Date().toISOString();
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const mgbConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            if (!mgbConfigDoc || !mgbConfigDoc.BASE_URL) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const mgbCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!mgbCredentialsDoc || !mgbCredentialsDoc?.USERNAME || !mgbCredentialsDoc?.PASSWORD || !mgbCredentialsDoc?.AGENCY_CODE) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            const supplierCountriesApi = `${mgbConfigDoc.BASE_URL}hotel/getnationalities`;
            this.loggerService.log(`Supplier Countries Download API: ${supplierCountriesApi}`);
            const supplierRequest = {
                Login: {
                    AgencyCode: mgbCredentialsDoc?.AGENCY_CODE,
                    Username: mgbCredentialsDoc.USERNAME,
                    Password: mgbCredentialsDoc.PASSWORD,
                },
                Language: mgbConfigDoc?.LANG_CODE,
            };
            let countriesResponse;
            try {
                countriesResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} Countries API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierCountriesApi,
                    method: "POST",
                    data: supplierRequest,
                    headers: this.headers,
                    signal,
                }), this.loggerService);
                this.loggerService.debug(`Supplier Countries Response: ${JSON.stringify(countriesResponse)}`);
                if (!countriesResponse || !countriesResponse?.status) {
                    this.loggerService.log("Error Ocuured in supplier response:" + JSON.stringify(countriesResponse));
                    return {
                        success: false,
                        message: "Error Occured in Supplier Response.",
                    };
                }
                this.loggerService.log(`Fetched ${countriesResponse?.nationalityTypes?.nationalityType?.length} countries.`);
            }
            catch (error) {
                if (error.name === "AbortError" || signal.aborted) {
                    this.loggerService.warn("Download country aborted by client during countries data fetch");
                    return { success: false, message: "Request aborted by client" };
                }
                throw error;
            }
            const countryList = countriesResponse.nationalityTypes?.nationalityType || [];
            if (!countryList.length) {
                this.loggerService.warn(`No data found for the countries from the ${supplierCode} API.`);
                return {
                    success: true,
                    message: `No country data found from the ${supplierCode} API.`,
                };
            }
            const updatedCountryData = countryList.map((country) => ({
                updateOne: {
                    filter: { code: country.code },
                    update: {
                        $set: {
                            ...country,
                            IsDownloaded: false,
                            lastDownloadTime: currentUtcTime,
                        },
                    },
                    upsert: true,
                },
            }));
            if (signal.aborted) {
                this.loggerService.warn("Aborted before saving data in database by client");
                return { success: false, message: "Request aborted by client" };
            }
            this.loggerService.log(`Starting saving ${updatedCountryData.length} country records to database.`);
            const batchStart = Date.now();
            const result = await countryModel.bulkWrite(updatedCountryData, { ordered: false, });
            const batchDuration = Date.now() - batchStart;
            this.loggerService.log(`Countries database operation completed: inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, Total processed: ${updatedCountryData.length}.`);
            this.loggerService.log(`Countries database operation completed in ${batchDuration} ms.`);
            return {
                success: true,
                message: "Country data download process completed successfully",
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn(`Download country aborted during fetching and saving country data for supplier ${supplierCode}`);
                return { success: false, message: "Request aborted by client" };
            }
            this.loggerService.error("Error occurred during country data download", error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener("abort", onAbort);
        }
    }
    async downloadCity(supplierCode, signal, clientCode) {
        this.loggerService.log(`Starting city download for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn("Download city aborted by client.");
        signal.addEventListener("abort", onAbort, { once: true });
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            const currentUtcTime = new Date().toISOString();
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const mgbConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!mgbConfigDoc || !commonConfigDoc || !mgbConfigDoc?.BASE_URL) {
                this.loggerService.warn(`Download Config does not exist for this supplier.`);
                return null;
            }
            const mgbCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!mgbCredentialsDoc || !mgbCredentialsDoc.USERNAME || !mgbCredentialsDoc.PASSWORD || !mgbCredentialsDoc?.AGENCY_CODE) {
                this.loggerService.warn(`Download credentials do not exist for this supplier.`);
                return null;
            }
            const supplierRequest = {
                Login: {
                    AgencyCode: mgbCredentialsDoc?.AGENCY_CODE,
                    Username: mgbCredentialsDoc.USERNAME,
                    Password: mgbCredentialsDoc.PASSWORD,
                },
                Language: mgbConfigDoc?.LANG_CODE,
            };
            if (signal.aborted) {
                this.loggerService.warn("City download aborted before starting download.");
                return { success: false, message: "Request aborted by client" };
            }
            const supplierCityApi = `${mgbConfigDoc?.BASE_URL}Hotel/GetDestinations`;
            this.loggerService.log(`Supplier Cities Download API: ${supplierCityApi}`);
            let response;
            try {
                response = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierCityApi,
                    method: "POST",
                    data: supplierRequest,
                    headers: this.headers,
                    timeout: commonConfigDoc?.API_REQUEST_TIMEOUT_MIN * 60000,
                    signal: localController.signal,
                });
            }
            catch (error) {
                if (error.name === "AbortError" || signal.aborted) {
                    this.loggerService.warn("City download aborted during city data fetch.");
                    return { success: false, message: "Request aborted by client" };
                }
                throw error;
            }
            this.loggerService.debug(`Supplier Cities API Response: ${JSON.stringify(response)}`);
            if (!response || !response?.status) {
                this.loggerService.warn("Supplier Response not found.");
                return { success: false, message: "Supplier Response not found." };
            }
            if (!response?.continents?.continent) {
                this.loggerService.warn("Unexpected response format: missing continents data.");
                return { success: false, message: "Invalid response format from supplier API." };
            }
            const countries = response.continents.continent.flatMap((c) => c?.countries?.country || []);
            this.loggerService.log(`Got city data response for ${countries?.length} countries.`);
            for (const element of countries) {
                if (signal.aborted) {
                    this.loggerService.warn("City download aborted before processing countries.");
                    return { success: false, message: "Request aborted by client" };
                }
                this.loggerService.log(`Adding city data started for country ${element?.name}`);
                const cityList = element?.cities?.city || [];
                if (!cityList.length) {
                    this.loggerService.warn(`No cities found for country ${element?.name}`);
                    continue;
                }
                this.loggerService.log(`There are ${cityList?.length} cities found for country ${element?.name}`);
                const updatedCityData = cityList.map((city) => ({
                    updateOne: {
                        filter: { code: city.code },
                        update: {
                            $set: {
                                ...city,
                                country_code: element?.code,
                                IsDownloaded: false,
                                lastDownload: currentUtcTime,
                            },
                        },
                        upsert: true,
                    },
                }));
                try {
                    const batchStart = Date.now();
                    const result = await cityModel.bulkWrite(updatedCityData, { ordered: false });
                    const batchDuration = Date.now() - batchStart;
                    this.loggerService.log(`Saved cities for countryCode: ${element?.code} — Inserted: ${result.upsertedCount}, Updated: ${result.modifiedCount}, Processed: ${result.matchedCount} in ${batchDuration} ms.`);
                    this.loggerService.log(`Adding city data finished for country ${element?.name}`);
                }
                catch (error) {
                    if (signal.aborted || error.name === "AbortError") {
                        this.loggerService.warn("Aborted during database write.");
                        return { success: false, message: "Request aborted by client" };
                    }
                    this.loggerService.error(`Failed to save cities for countryCode: ${element?.code}`, error.stack || error.message);
                }
            }
            this.loggerService.log("City data download process completed successfully.");
            return {
                success: true,
                message: "City data download process completed successfully.",
            };
        }
        catch (error) {
            if (signal.aborted || error.name === "AbortError") {
                this.loggerService.warn("City download aborted during exception.");
                return { success: false, message: "Request aborted by client" };
            }
            this.loggerService.error("Error occurred during city data download", error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener("abort", onAbort);
        }
    }
    async downloadHotel(supplierCode, signal, clientCode) {
        this.loggerService.log(`--- Starting hotel download for supplier: ${supplierCode} ---`);
        const onAbort = () => this.loggerService.warn("Download hotel aborted by client.");
        signal.addEventListener("abort", onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const mgbConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!mgbConfigDoc || !commonConfigDoc) {
                this.loggerService.warn(`Download config missing for supplier ${supplierCode}.`);
                return null;
            }
            const mgbCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!mgbCredentialsDoc?.USERNAME || !mgbCredentialsDoc?.PASSWORD || !mgbCredentialsDoc?.AGENCY_CODE) {
                this.loggerService.warn(`Credentials missing for supplier ${supplierCode}.`);
                return null;
            }
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, mgbConfigDoc, commonConfigDoc, mgbCredentialsDoc, signal);
            if (signal.aborted) {
                this.loggerService.warn("Hotel download aborted during processing.");
                return { success: false, message: "Request aborted by client" };
            }
            if (result) {
                this.loggerService.log(`--- Hotel download completed successfully for supplier: ${supplierCode} ---`);
                return { success: true, message: "Hotel download completed successfully.", };
            }
            else {
                this.loggerService.log(`No hotel data found for ${supplierCode}.`);
                return { success: true, message: `No hotel data found from the ${supplierCode} API.`, };
            }
        }
        catch (error) {
            if (signal.aborted || error.name === "AbortError") {
                this.loggerService.warn("Hotel download aborted during fetch/save.");
                return { success: false, message: "Request aborted by client" };
            }
            this.loggerService.error("Error occurred during hotel download", error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener("abort", onAbort);
        }
    }
    async processDownloadHotel(countryModel, cityModel, hotelModel, mgbConfigDoc, commonConfigDoc, mgbCredentialsDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const currentUtcTime = new Date().toISOString();
        let success = true;
        try {
            const baseHotelListSupplierRequest = {
                Login: {
                    AgencyCode: mgbCredentialsDoc.AGENCY_CODE,
                    Username: mgbCredentialsDoc.USERNAME,
                    Password: mgbCredentialsDoc.PASSWORD,
                },
                Language: mgbConfigDoc.LANG_CODE,
                Hotels: { Code: [] },
                DetailLevel: "BASIC",
            };
            const countriesToProcess = await countryModel.find({ IsDownloaded: false }, { code: 1, _id: 0 }).sort({ code: 1 });
            if (!countriesToProcess.length) {
                this.loggerService.log("No countries found to download.");
                return false;
            }
            this.loggerService.log(`Found ${countriesToProcess.length} countries to download hotel.`);
            for (const { code: countryCode } of countriesToProcess) {
                if (signal.aborted) {
                    this.loggerService.warn("Download aborted before processing countries.");
                    return false;
                }
                this.loggerService.log(`--- Start Download HotelData for country: ${countryCode} ---`);
                const cities = await cityModel.find({ country_code: countryCode, $or: [{ IsDownloaded: false }, { IsDownloaded: { $exists: false } }], }).sort({ code: 1 });
                if (!cities.length) {
                    this.loggerService.log(`No pending cities found for country ${countryCode}.`);
                    await countryModel.updateOne({ code: countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: currentUtcTime } });
                    this.loggerService.log(`Updated IsDownloaded and lastDownloadTime for country: ${countryCode}.`);
                    continue;
                }
                const cityBatches = (0, batch_utils_1.batchdata)(cities, commonConfigDoc.CITY_BATCH_SIZE);
                const supplierHotelApi = `${mgbConfigDoc.BASE_URL}Hotel/GetHotelList`;
                this.loggerService.log(`Supplier HotelCodes Download API: ${supplierHotelApi}`);
                for (const cityBatch of cityBatches) {
                    if (signal.aborted) {
                        this.loggerService.warn("Hotel Download aborted during city batch processing.");
                        return false;
                    }
                    for (const city of cityBatch) {
                        if (signal.aborted) {
                            this.loggerService.warn(`Aborted before processing city: ${city.code}`);
                            return false;
                        }
                        this.loggerService.log(`--- Start Fetching HotelCodes for City: ${city.name} (${city.code}) ---`);
                        let hotelCodes = [];
                        try {
                            const response = await this.supplierLimiter.schedule(() => (0, timming_logger_utils_1.timeExecution)(`Hotel Code API for city ${city.name} (${city.code})`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: supplierHotelApi,
                                method: "POST",
                                data: {
                                    ...baseHotelListSupplierRequest,
                                    Country: countryCode,
                                    City: city.code,
                                },
                                headers: this.headers,
                                timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                                signal: localController.signal,
                            }), this.loggerService));
                            if (!response || !response.status) {
                                this.loggerService.error(`Invalid Supplier API Response while getting HotelCodes for City: ${city.name} (${city.code})`);
                                this.loggerService.error(`Invalid Supplier API Response for City ${city.name} (${city.code}): ${JSON.stringify(response)}.`);
                                success = false;
                                continue;
                            }
                            this.loggerService.log(`Got total ${response.noOfHotels} number of Hotels for City: ${city.name} (${city.code})`);
                            const hotels = response?.hotels?.hotel || [];
                            hotelCodes = hotels.map((h) => h.code).filter(Boolean);
                            this.loggerService.debug(`HotelCodes found for ${city.name} (${city.code}) are: ${hotelCodes.join(",")}`);
                            await cityModel.updateOne({ code: city.code }, { $set: { hotelCodes } });
                        }
                        catch (err) {
                            if (signal.aborted)
                                return false;
                            this.loggerService.error(`Error fetching hotel codes for city: ${city.name} (${city.code})`, err.stack || err.message);
                            success = false;
                            continue;
                        }
                        const hotelDetailSuccess = await this.processHotelDetailsForCity(city, hotelModel, mgbConfigDoc, commonConfigDoc, mgbCredentialsDoc, signal);
                        if (!hotelDetailSuccess) {
                            this.loggerService.warn(`HotelDetails failed for city: ${city.name} (${city.code})`);
                            return false;
                        }
                        await cityModel.updateOne({ code: city.code }, { $set: { IsDownloaded: true, lastDownload: new Date().toISOString() } });
                        this.loggerService.log(`City ${city.name} (${city.code}) Downloaded Completed and marked as IsDownloaded to true.`);
                    }
                }
                const remainingCities = await cityModel.countDocuments({ country_code: countryCode, IsDownloaded: false });
                if (remainingCities === 0) {
                    await countryModel.updateOne({ code: countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: currentUtcTime }, });
                    this.loggerService.log(`Updated IsDownloaded and lastDownloadTime for country: ${countryCode}.`);
                }
            }
            this.loggerService.log("--- All countries processed successfully ---");
            return success;
        }
        catch (error) {
            if (signal.aborted || error.name === "AbortError") {
                this.loggerService.warn("Download aborted by client in processDownloadHotel.");
                return false;
            }
            this.loggerService.error(`Error in processDownloadHotel: ${error.message}`, error.stack);
            return false;
        }
    }
    async processHotelDetailsForCity(city, hotelModel, mgbConfigDoc, commonConfigDoc, mgbCredentialsDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const failedHotelCodes = [];
        try {
            if (!Array.isArray(city.hotelCodes) || city.hotelCodes.length === 0) {
                this.loggerService.log(`No HotelCodes found for City ${city.name} (${city.code}) - skipping.`);
                return true;
            }
            const baseSupplierRequest = {
                Login: {
                    AgencyCode: mgbCredentialsDoc.AGENCY_CODE,
                    Username: mgbCredentialsDoc.USERNAME,
                    Password: mgbCredentialsDoc.PASSWORD,
                },
                Language: mgbConfigDoc.LANG_CODE,
                DetailLevel: "FULL",
            };
            const supplierHotelDetailApi = `${mgbConfigDoc.BASE_URL}Hotel/GetHotelDetail`;
            this.loggerService.log(`Supplier HotelDetail API: ${supplierHotelDetailApi}`);
            const hotelBatches = (0, batch_utils_1.batchdata)(city.hotelCodes, commonConfigDoc.HOTEL_CODE_BATCH_SIZE);
            for (const batch of hotelBatches) {
                if (signal.aborted) {
                    this.loggerService.warn("Hotel details download aborted during hotel code batch");
                    return false;
                }
                const bulkOps = [];
                for (const hotelCode of batch) {
                    if (signal.aborted) {
                        this.loggerService.warn("Hotel details download aborted before fetching hotelDetail.");
                        break;
                    }
                    try {
                        const response = await this.supplierLimiter.schedule(() => (0, timming_logger_utils_1.timeExecution)(`Hotel Details API for hotel ${hotelCode} from city ${city.name}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                            url: supplierHotelDetailApi,
                            method: "POST",
                            data: {
                                ...baseSupplierRequest,
                                HotelCode: hotelCode,
                            },
                            headers: this.headers,
                            timeout: commonConfigDoc.API_REQUEST_TIMEOUT_MIN * 60000,
                            signal: localController.signal,
                        }), this.loggerService));
                        if (!response?.status) {
                            failedHotelCodes.push(hotelCode);
                            this.loggerService.error(`Invalid HotelDetail response for Hotel ${hotelCode}: ${JSON.stringify(response)}`);
                            continue;
                        }
                        bulkOps.push({
                            updateOne: {
                                filter: { hotelCode: response.hotel.hotelCode },
                                update: {
                                    $set: {
                                        ...response.hotel,
                                        lastDownload: new Date().toISOString(),
                                    },
                                },
                                upsert: true,
                            },
                        });
                    }
                    catch (err) {
                        failedHotelCodes.push(hotelCode);
                        if (signal.aborted)
                            break;
                        this.loggerService.error(`Error processing hotel ${hotelCode}`, err.stack || err.message);
                    }
                }
                if (bulkOps.length > 0) {
                    const start = Date.now();
                    const result = await hotelModel.bulkWrite(bulkOps, { ordered: false, });
                    const duration = Date.now() - start;
                    this.loggerService.log(`Bulk upsert ${result.upsertedCount + result.modifiedCount} HotelDetails for city ${city.name}(${city.code}) completed in ${duration} ms.`);
                }
            }
            if (failedHotelCodes.length > 0) {
                this.loggerService.error(`Hotel Static Data Download Failed for City: ${city.name}(${city.code}) HotelCodes(Count: ${failedHotelCodes.length}): ${failedHotelCodes.join(",")}`);
            }
            else {
                this.loggerService.log(`All Hotel Static Data download for City: ${city.name}(${city.code}) which are got from City Collection.`);
            }
            this.loggerService.log(`Hotel Static Data Download completed for city: ${city.name}(${city.code})`);
            return true;
        }
        catch (error) {
            if (signal.aborted || error.name === "AbortError") {
                this.loggerService.warn("Hotel details download aborted due to abort error");
                return false;
            }
            this.loggerService.error(`Error in processHotelDetailsForCity: ${error.message}`, error.stack);
            return false;
        }
    }
};
exports.MgbDownloadService = MgbDownloadService;
exports.MgbDownloadService = MgbDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], MgbDownloadService);
//# sourceMappingURL=download.service.js.map