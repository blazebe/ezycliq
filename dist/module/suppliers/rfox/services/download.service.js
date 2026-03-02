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
exports.RfoxDownloadService = void 0;
const common_1 = require("@nestjs/common");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const app_constants_1 = require("../../../../common/constants/app.constants");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const supplier_collection_enum_1 = require("./../../../../shared/database/enum/supplier-collection.enum");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
const normalize_name_utils_1 = require("../../../../common/utils/normalize-name-utils");
let RfoxDownloadService = class RfoxDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    isValidHotelCode(code) {
        return code !== null && code !== undefined && String(code).trim() !== '' && !isNaN(Number(code)) && Number(code) > 0;
    }
    isNullHotelDetails(hotelDetails) {
        if (!hotelDetails)
            return true;
        return hotelDetails.pkHotel === 0 || !hotelDetails.hotelName;
    }
    async downloadCountry(supplierCode, signal) {
        this.loggerService.log(`Starting download process for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download country aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const rfoxConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!rfoxConfigDoc || !rfoxConfigDoc?.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Supplier Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Download Common Config does not Exist for this supplier.`);
                return null;
            }
            const apiTimeOut = rfoxConfigDoc.API_REQUEST_TIMEOUT_MIN || commonConfigDoc.API_REQUEST_TIMEOUT_MIN;
            const supplierCountriesApi = `${rfoxConfigDoc.DOWNLOAD_BASE_API}GetCountry`;
            const supplierNationalitiesApi = `${rfoxConfigDoc.DOWNLOAD_BASE_API}GETNationality`;
            let countries;
            try {
                countries = await (0, third_party_api_utils_1.fetchDataFromUrl)({ url: supplierCountriesApi, method: 'POST', timeout: apiTimeOut * 60000, signal });
                this.loggerService.log(`Fetched ${countries.length} countries.`);
            }
            catch (error) {
                if (error.name === 'AbortError' || signal.aborted) {
                    this.loggerService.warn('Download country aborted by client during countries data fetch');
                    return { success: false, message: 'Request aborted by client' };
                }
                throw error;
            }
            let nationalities;
            try {
                nationalities = await (0, third_party_api_utils_1.fetchDataFromUrl)({ url: supplierNationalitiesApi, method: 'POST', timeout: apiTimeOut * 60000, signal });
                this.loggerService.log(`Fetched ${nationalities.length} nationalities.`);
            }
            catch (error) {
                if (error.name === 'AbortError' || signal.aborted) {
                    this.loggerService.warn('Download country aborted by client during nationalities data fetch');
                    return { success: false, message: 'Request aborted by client' };
                }
                throw error;
            }
            if (!countries.length || !nationalities.length) {
                this.loggerService.warn(`No data found for the nationalities or countries from the ${supplierCode} API .`);
                return {
                    success: true,
                    message: `No country and nationalities data found from the ${supplierCode} API.`,
                };
            }
            const countriesData = countries.map((c) => ({
                ...c,
                countryCode: c.countryCode?.trim(),
                countryISO2: c.countryISO2?.trim(),
                countryISO3: c.countryISO3?.trim(),
                countryName: c.countryName?.trim(),
                continentName: c.continentName?.trim(),
                continentCode: c.continentCode?.trim(),
                IsDownloaded: false,
                lastDownloadTime: new Date().toISOString(),
            }));
            const nationalitiesData = nationalities.map((n) => ({
                ...n,
                code: n.code?.trim(),
                name: n.name?.trim(),
                description: n.description?.trim(),
            }));
            const nationalityMap = nationalitiesData.reduce((map, nat) => {
                if (nat.code) {
                    map[nat.code] = nat;
                }
                return map;
            }, {});
            const mergedData = countriesData.map((country) => {
                const matchingNationality = country.countryCode ? nationalityMap[country.countryCode] : null;
                return {
                    ...country,
                    ...(matchingNationality && {
                        pkNationality: matchingNationality.pkNationality,
                        code: matchingNationality.code,
                        name: matchingNationality.name,
                        description: matchingNationality.description,
                        nationalityIsActive: matchingNationality.isActive,
                    }),
                };
            });
            const updatedCountryData = mergedData.map((country) => ({
                updateOne: {
                    filter: { countryCode: country.countryCode },
                    update: { $set: country },
                    upsert: true,
                },
            }));
            if (signal.aborted) {
                this.loggerService.warn('Aborted before saving data in database by client');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.log(`Starting saving  ${updatedCountryData.length} country records to DB.`);
            const batchStart = Date.now();
            const result = await countryModel.bulkWrite(updatedCountryData, { ordered: false });
            const batchDuration = Date.now() - batchStart;
            this.loggerService.log(`Countries database operation completed: inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, Total processed: ${mergedData.length}.`);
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
    async downloadCity(supplierCode, signal) {
        this.loggerService.log(`Starting city download for supplierCode: ${supplierCode}`);
        const onAbort = () => this.loggerService.warn('Download city aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const rfoxConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!rfoxConfigDoc || !rfoxConfigDoc.DOWNLOAD_BASE_API) {
                this.loggerService.warn(`Download Supplier Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Download Common Config does not Exist for this supplier.`);
                return null;
            }
            const apiTimeOut = rfoxConfigDoc.API_REQUEST_TIMEOUT_MIN || commonConfigDoc.API_REQUEST_TIMEOUT_MIN;
            const countries = await countryModel.find({ IsDownloaded: false }, { countryCode: 1, _id: 0 }).sort({ countryCode: 1 });
            this.loggerService.log(`Fetched ${countries.length} countries from database`);
            if (!countries.length) {
                this.loggerService.warn('No countries found in the database.');
                return {
                    success: true,
                    message: `No country data found in the database.`,
                };
            }
            if (signal.aborted) {
                this.loggerService.warn('City download aborted before downloading city data');
                return { success: false, message: 'Request aborted by client' };
            }
            for (const { countryCode } of countries) {
                this.loggerService.log(`--- Starting city download for countryCode: ${countryCode} --- `);
                if (signal.aborted) {
                    this.loggerService.warn('City download aborted during downloading city data');
                    return { success: false, message: 'Request aborted by client' };
                }
                try {
                    const cityApiUrl = `${rfoxConfigDoc.DOWNLOAD_BASE_API}GETCityBYCOuntryID?CountryCode=${countryCode}`;
                    let cities;
                    try {
                        cities = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                            url: cityApiUrl,
                            method: 'POST',
                            timeout: apiTimeOut * 60000,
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
                    if (!cities.length) {
                        this.loggerService.warn(`No cities found for countryCode: ${countryCode}`);
                        continue;
                    }
                    this.loggerService.log(`Fetched ${cities.length} cities for countryCode: ${countryCode}`);
                    if (signal.aborted) {
                        this.loggerService.warn('City download aborted after fetching city data');
                        return { success: false, message: 'Request aborted by client' };
                    }
                    const updatedCityData = cities.map((city) => {
                        const normalizedCityName = typeof city.cityname === 'string' ? (0, normalize_name_utils_1.normalizeText)(city.cityname) : city.cityname;
                        return {
                            updateOne: {
                                filter: { pkCity: city.pkCity },
                                update: {
                                    $set: {
                                        countryCode: city.countryCode?.trim?.(),
                                        cityname: normalizedCityName,
                                        pkCity: city.pkCity,
                                        isActive: city.isActive,
                                        lastDownloadTime: new Date().toISOString(),
                                        IsDownloaded: false,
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
                    this.loggerService.log(`Cities saved in the database for country: ${countryCode} — Inserted: ${result.upsertedCount}, Updated: ${result.modifiedCount}, Total: ${updatedCityData.length} in ${batchDuration} ms.`);
                    this.loggerService.log(`--- Finished city download for countryCode: ${countryCode} --- `);
                }
                catch (error) {
                    if (signal.aborted || error.name === 'AbortError') {
                        this.loggerService.warn('City download aborted during city processing due to abort by client');
                        return { success: false, message: 'Request aborted by client' };
                    }
                    this.loggerService.error(`Failed to download cities for countryCode: ${countryCode}`, error.stack || error.message);
                    continue;
                }
            }
            this.loggerService.log('--- City data download process completed successfully --- ');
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
    async downloadHotel(supplierCode, signal) {
        this.loggerService.log(`--- Starting hotel download for supplier: ${supplierCode} ---`);
        const onAbort = () => this.loggerService.warn('Hotel download aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const rfoxConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!rfoxConfigDoc ||
                !rfoxConfigDoc.DOWNLOAD_BASE_API ||
                !rfoxConfigDoc.GET_HOTEL_APISUPPLIERCODE_PARAM ||
                !rfoxConfigDoc.GET_HOTEL_MARKETID_PARAM ||
                !rfoxConfigDoc.GET_HOTEL_COMPANYID_PARAM ||
                !rfoxConfigDoc.HOTEL_STATIC_DATA_ISCACHING_PARAM ||
                !rfoxConfigDoc.HOTEL_STATIC_DATA_COMPANYCODE_PARAM ||
                !rfoxConfigDoc.HOTEL_STATIC_DATA_LANGUAGEID_PARAM ||
                !rfoxConfigDoc.BASE_IMG_URL) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Download Common Config does not Exist for this supplier.`);
                return null;
            }
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, rfoxConfigDoc, commonConfigDoc, signal);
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
    async processDownloadHotel(countryModel, cityModel, hotelModel, rfoxConfigDoc, commonConfigDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const citybatchsize = rfoxConfigDoc.CITY_BATCH_SIZE || commonConfigDoc.CITY_BATCH_SIZE;
        const apiTimeOut = rfoxConfigDoc.API_REQUEST_TIMEOUT_MIN || commonConfigDoc.API_REQUEST_TIMEOUT_MIN;
        let success = true;
        try {
            const countriesToProcess = await countryModel.find({ IsDownloaded: false }, { countryCode: 1, _id: 0 }).sort({ countryCode: 1 });
            this.loggerService.log(`Countries to download: ${countriesToProcess.length}`);
            if (!countriesToProcess.length) {
                this.loggerService.log('No countries found to download Hotel Codes process.');
                return false;
            }
            for (const { countryCode } of countriesToProcess) {
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted during country code processing.');
                    return false;
                }
                this.loggerService.log(`Starting processing hotel codes for country: ${countryCode}`);
                const cities = await cityModel.find({ countryCode, IsDownloaded: false }).sort({ cityname: 1 });
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after fetching cities');
                    return false;
                }
                if (!cities.length) {
                    this.loggerService.log(`No cities found for country ${countryCode}.`);
                    await countryModel.updateOne({ countryCode }, {
                        $set: {
                            IsDownloaded: true,
                            lastDownloadTime: new Date().toISOString(),
                        },
                    });
                    this.loggerService.log(`Updated IsDownloaded and updated lastDownloadTime for country: ${countryCode}.`);
                    continue;
                }
                const cityBatches = (0, batch_utils_1.batchdata)(cities, citybatchsize);
                for (let i = 0; i < cityBatches.length; i++) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel download aborted during process city batch.');
                        return false;
                    }
                    const cityBatch = cityBatches[i];
                    const results = await Promise.allSettled(cityBatch.map(async (city) => {
                        if (signal.aborted) {
                            this.loggerService.warn('Hotel download aborted before fetching hotel codes');
                            return { city };
                        }
                        try {
                            const supplierHotelApi = `${rfoxConfigDoc.DOWNLOAD_BASE_API}GETHotelByCityList`;
                            const data = {
                                companyId: rfoxConfigDoc.GET_HOTEL_COMPANYID_PARAM,
                                citiesList: [city.pkCity],
                                marketId: rfoxConfigDoc.GET_HOTEL_MARKETID_PARAM,
                                isPOI: false,
                            };
                            const supplierHotelApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Codes API for city ${city.cityname}:${city.pkCity}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: supplierHotelApi,
                                method: 'POST',
                                data,
                                timeout: apiTimeOut * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const rawHotelIds = Array.isArray(supplierHotelApiResponse) ? supplierHotelApiResponse.map((h) => h.pkHotel).filter((id) => id != null && Number(id) > 0) : [];
                            const hotelCodes = [...new Set(rawHotelIds)].map(String);
                            return { city, hotelCodes };
                        }
                        catch (err) {
                            this.loggerService.error(`Error fetching hotel codes for city ${city.cityname} - ${city.code}: ${err.message}`);
                            return { city, hotelCodes: [] };
                        }
                    }));
                    const bulkOps = results.map((r, idx) => {
                        if (r.status === 'fulfilled') {
                            return {
                                updateOne: {
                                    filter: { pkCity: r.value.city.pkCity },
                                    update: { $set: { hotelCodes: r.value.hotelCodes } },
                                    upsert: true,
                                },
                            };
                        }
                        else {
                            const city = cityBatch[idx];
                            this.loggerService.error(`Error fetching hotel codes for city ${city.cityname} - ${city.code}: ${r.reason?.message || r.reason}`);
                            return {
                                updateOne: {
                                    filter: { code: city.code },
                                    update: { $set: { hotelCodes: [] } },
                                    upsert: true,
                                },
                            };
                        }
                    });
                    const batchStart = Date.now();
                    if (bulkOps.length > 0) {
                        await cityModel.bulkWrite(bulkOps, { ordered: false });
                        const batchDuration = Date.now() - batchStart;
                        this.loggerService.log(`Bulk upsert hotelCodes for ${bulkOps.length} cities completed in ${batchDuration} ms.`);
                    }
                    results.forEach((result, idx) => {
                        if (result.status === 'rejected') {
                            const city = cityBatch[idx];
                            this.loggerService.error(`Error processing city ${city.cityname} - ${city.code}: ${result.reason.message || result.reason}`);
                            success = false;
                        }
                    });
                }
                this.loggerService.log(`--- Finished fetching hotel codes for country: ${countryCode} ---`);
                const hotelDetailsSuccess = await this.processHotelDetailsForCountry(countryCode, cityModel, hotelModel, rfoxConfigDoc, commonConfigDoc, signal);
                if (!hotelDetailsSuccess) {
                    this.loggerService.warn(`Some hotel details failed for country ${countryCode}`);
                    success = false;
                }
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after processing for hotel details');
                    return false;
                }
                await countryModel.updateOne({ countryCode }, {
                    $set: {
                        IsDownloaded: true,
                        lastDownloadTime: new Date().toISOString(),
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
    async processHotelDetailsForCountry(countryCode, cityModel, hotelModel, rfoxConfigDoc, commonConfigDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const apiTimeOut = rfoxConfigDoc.API_REQUEST_TIMEOUT_MIN || commonConfigDoc.API_REQUEST_TIMEOUT_MIN;
        const hotelCodeBatchSize = rfoxConfigDoc.HOTEL_CODE_BATCH_SIZE || commonConfigDoc.HOTEL_CODE_BATCH_SIZE;
        const countryInvalidHotelCodes = [];
        const countryFailedHotelCodes = [];
        try {
            const citiesWithHotelCodes = await cityModel.find({ countryCode, IsDownloaded: false }).sort({ cityname: 1 });
            this.loggerService.log(`Starting processing hotel details for country: ${countryCode}`);
            if (signal.aborted) {
                this.loggerService.warn('Hotel details download aborted after fetching cities with hotel codes');
                return false;
            }
            for (const city of citiesWithHotelCodes) {
                let allCityBatchesSuccessful = true;
                const cityInvalidHotelCodes = [];
                const cityFailedHotelCodes = [];
                if (signal.aborted) {
                    this.loggerService.warn('Hotel details download aborted during processing city for hotel codes');
                    return false;
                }
                if (!Array.isArray(city.hotelCodes) || city.hotelCodes.length === 0) {
                    this.loggerService.log(`No hotel codes found for city ${city.cityname} (${city.pkCity}) - skipping.`);
                    await cityModel.updateOne({ pkCity: city.pkCity }, { $set: { lastDownloadTime: new Date().toISOString(), IsDownloaded: true } });
                    continue;
                }
                const hotelBatches = (0, batch_utils_1.batchdata)(city.hotelCodes, hotelCodeBatchSize);
                for (let i = 0; i < hotelBatches.length; i++) {
                    if (signal.aborted) {
                        this.loggerService.warn('Hotel details download aborted during batch processing');
                        return false;
                    }
                    const batch = hotelBatches[i];
                    const batchResults = await Promise.allSettled(batch.map(async (hotelCode) => {
                        if (signal.aborted) {
                            this.loggerService.warn('Hotel details download aborted inside batch map');
                            return;
                        }
                        if (!this.isValidHotelCode(hotelCode)) {
                            cityInvalidHotelCodes.push(hotelCode);
                            countryInvalidHotelCodes.push(hotelCode);
                            this.loggerService.warn(`[INVALID HOTEL CODE] hotelCode=${hotelCode} | city=${city.cityname} (${city.pkCity})`);
                            return null;
                        }
                        try {
                            const isCachingBoolean = rfoxConfigDoc.HOTEL_STATIC_DATA_ISCACHING_PARAM === 'true' || 'TRUE';
                            const hotelIdString = String(hotelCode);
                            const supplierHoteldetailsResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Details API for hotel ${hotelCode} from city: ${city.cityname}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: `${rfoxConfigDoc.DOWNLOAD_BASE_API}GetHotelStaticDataForBE`,
                                method: 'POST',
                                data: {
                                    isCaching: isCachingBoolean,
                                    marketID: rfoxConfigDoc.HOTEL_STATIC_DATA_MARKETID_PARAM,
                                    companyCode: rfoxConfigDoc.HOTEL_STATIC_DATA_COMPANYCODE_PARAM,
                                    hotelId: hotelIdString,
                                    languageid: rfoxConfigDoc.HOTEL_STATIC_DATA_LANGUAGEID_PARAM,
                                },
                                timeout: apiTimeOut * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelDetails = supplierHoteldetailsResponse || null;
                            if (!hotelDetails || this.isNullHotelDetails(hotelDetails)) {
                                cityInvalidHotelCodes.push(hotelCode);
                                countryInvalidHotelCodes.push(hotelCode);
                                this.loggerService.warn(`[NULL HOTEL DETAILS] hotelCode=${hotelCode} | city=${city.cityname} (${city.pkCity})`);
                                return null;
                            }
                            if (hotelDetails) {
                                hotelDetails.thumbnailPicture = hotelDetails.thumbnailPicture ? rfoxConfigDoc.BASE_IMG_URL + hotelDetails.thumbnailPicture : null;
                                if (Array.isArray(hotelDetails.imageList)) {
                                    hotelDetails.imageList = hotelDetails.imageList.map((img) => ({
                                        ...img,
                                        imageSource: img.imageSource ? rfoxConfigDoc.BASE_IMG_URL + img.imageSource : null,
                                    }));
                                }
                                const normalize = (h) => {
                                    if (h && typeof h === 'object') {
                                        if (typeof h.cityName === 'string') {
                                            h.cityName = h.cityName.trim() ? (0, normalize_name_utils_1.normalizeText)(h.cityName) : h.cityName;
                                        }
                                        if (typeof h.hotelName === 'string') {
                                            h.hotelName = h.hotelName.trim() ? (0, normalize_name_utils_1.normalizeText)(h.hotelName) : h.hotelName;
                                        }
                                        if (typeof h.hotelName2 === 'string') {
                                            h.hotelName2 = h.hotelName2.trim() ? (0, normalize_name_utils_1.normalizeText)(h.hotelName2) : h.hotelName2;
                                        }
                                    }
                                    return h;
                                };
                                const normalizedHotelDetails = normalize(hotelDetails);
                                return { hotelCode, hotelDetails: normalizedHotelDetails };
                            }
                        }
                        catch (err) {
                            this.loggerService.error(`Error processing hotel ${hotelCode}: ${err.message}`);
                            cityFailedHotelCodes.push(hotelCode);
                            countryFailedHotelCodes.push(hotelCode);
                            cityInvalidHotelCodes.push(hotelCode);
                            countryInvalidHotelCodes.push(hotelCode);
                            return null;
                        }
                    }));
                    const bulkOps = batchResults
                        .filter((r) => r.status === 'fulfilled' && r.value !== null && r.value.hotelDetails !== null)
                        .map((r) => {
                        const h = r.value.hotelDetails;
                        h.MID_G = '';
                        h.MID_V = '';
                        const pkHotel = Number(h.pkHotel);
                        if (!Number.isInteger(pkHotel) || pkHotel <= 0) {
                            this.loggerService.warn(`[SKIP INVALID pkHotel] pkHotel=${r.value.hotelDetails.pkHotel}`);
                            return null;
                        }
                        return {
                            updateOne: {
                                filter: { pkHotel },
                                update: { $set: h },
                                upsert: true,
                            },
                        };
                    })
                        .filter(Boolean);
                    const batchStart = Date.now();
                    if (bulkOps.length > 0) {
                        await hotelModel.bulkWrite(bulkOps, { ordered: false });
                        const batchDuration = Date.now() - batchStart;
                        this.loggerService.log(`Bulk upserted ${bulkOps.length} hotel details for city ${city.cityname} completed in ${batchDuration} ms.`);
                    }
                    batchResults.forEach((result, idx) => {
                        if (result.status === 'rejected') {
                            const failedHotelCode = batch[idx];
                            cityFailedHotelCodes.push(failedHotelCode);
                            countryFailedHotelCodes.push(failedHotelCode);
                            cityInvalidHotelCodes.push(failedHotelCode);
                            countryInvalidHotelCodes.push(failedHotelCode);
                            this.loggerService.warn(`[REJECTED HOTEL PROMISE] hotelCode=${failedHotelCode} | city=${city.cityname} (${city.pkCity})`);
                        }
                    });
                    batchResults.forEach((result) => {
                        if (result.status === 'rejected' || result.value == null) {
                            allCityBatchesSuccessful = false;
                        }
                    });
                }
                if (allCityBatchesSuccessful) {
                    await cityModel.updateOne({ pkCity: city.pkCity }, { $set: { lastDownloadTime: new Date().toISOString(), IsDownloaded: true } });
                }
                if (signal.aborted) {
                    this.loggerService.warn('Hotel details download aborted after city update');
                    return false;
                }
                if (cityInvalidHotelCodes.length) {
                    this.loggerService.warn(`--- City completed: ${city.cityname} (${city.pkCity}) | Invalid/Null hotel codes (${cityInvalidHotelCodes.length}): [${cityInvalidHotelCodes.join(', ')}]`);
                }
                if (cityFailedHotelCodes.length) {
                    this.loggerService.warn(`--- City completed: ${city.cityname} (${city.pkCity}) | Failed hotel codes (${cityFailedHotelCodes.length}): [${cityFailedHotelCodes.join(', ')}]`);
                }
            }
            if (countryInvalidHotelCodes.length) {
                this.loggerService.warn(`--- Country ${countryCode} completed | Invalid/Null hotel codes (${countryInvalidHotelCodes.length}): [${countryInvalidHotelCodes.join(', ')}]`);
            }
            if (countryFailedHotelCodes.length) {
                this.loggerService.warn(`--- Country ${countryCode} completed | Failed hotel codes (${countryFailedHotelCodes.length}): [${countryFailedHotelCodes.join(', ')}]`);
            }
            this.loggerService.log(`Finished processing hotel details for country: ${countryCode}`);
            return true;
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
exports.RfoxDownloadService = RfoxDownloadService;
exports.RfoxDownloadService = RfoxDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], RfoxDownloadService);
//# sourceMappingURL=download.service.js.map