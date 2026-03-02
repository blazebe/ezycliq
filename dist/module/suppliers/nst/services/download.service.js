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
exports.NstDownloadService = void 0;
const common_1 = require("@nestjs/common");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
const xmltojson_utils_1 = require("../utils/xmltojson-utils");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
let NstDownloadService = class NstDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    isValidHotelCode(code) {
        return code !== null && code !== undefined && String(code).trim() !== '' && !isNaN(Number(code)) && Number(code) > 0;
    }
    async downloadCountry(supplierCode, signal, clientCode) {
        const onAbort = () => this.loggerService.warn('Download country aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const nstCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            const nstConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!nstCredentialsDoc || !nstCredentialsDoc?.ACTOR || !nstCredentialsDoc?.USERNAME || !nstCredentialsDoc?.PASSWORD) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            if (!nstConfigDoc || !nstConfigDoc?.API_URL || !nstConfigDoc?.VERSION) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Common Config does not Exist for this supplier.`);
                return null;
            }
            const apiTimeout = nstConfigDoc?.API_REQUEST_TIMEOUT_MIN || commonConfigDoc?.API_REQUEST_TIMEOUT_MIN;
            const supplierCountriesApi = `${nstConfigDoc.API_URL}`;
            this.loggerService.debug(`Supplier countries API URL: ${supplierCountriesApi}`);
            const timestamp = new Date()
                .toISOString()
                .replace(/[-:T.Z]/g, '')
                .slice(0, 14);
            const xmlRequest = `<?xml version="1.0" encoding="UTF-8"?>
            <envelope>
              <header>
                <actor>${nstCredentialsDoc.ACTOR}</actor>
                <user>${nstCredentialsDoc.USERNAME}</user>
                <password>${nstCredentialsDoc.PASSWORD}</password>
                <version>${nstConfigDoc.VERSION}</version>
                <timestamp>${timestamp}</timestamp>
              </header>
              <query type="countries" product="hotel"/>
            </envelope>`;
            const supplierCountriesApiResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} Countries API`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                url: supplierCountriesApi,
                method: 'POST',
                data: xmlRequest,
                timeout: apiTimeout * 60000,
                signal,
            }), this.loggerService);
            const countryJsonData = await (0, xmltojson_utils_1.xmlToJson)(supplierCountriesApiResponse);
            const countriesData = countryJsonData?.response?.countries?.country;
            if (!Array.isArray(countriesData) || countriesData.length === 0) {
                this.loggerService.warn('No country data found in supplier response');
                return { success: true, message: 'No country data found from supplier' };
            }
            const bulkOps = countriesData
                .map((country) => {
                const countryCode = country?.code?._value;
                if (!countryCode)
                    return null;
                const updatedCountry = {
                    ...country,
                    countryCode,
                    lastDownloadTime: new Date().toISOString(),
                    IsDownloaded: false,
                };
                return {
                    updateOne: {
                        filter: { countryCode },
                        update: { $set: updatedCountry },
                        upsert: true,
                    },
                };
            })
                .filter(Boolean);
            if (!bulkOps.length) {
                this.loggerService.warn('No valid country data to save');
                return { success: true, message: 'No valid country data to save' };
            }
            if (signal.aborted) {
                this.loggerService.warn('Aborted before saving data in database by client');
                return { success: false, message: 'Request aborted by client' };
            }
            const result = await countryModel.bulkWrite(bulkOps, { ordered: false });
            this.loggerService.log(`Countries database operation completed: inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, total processed: ${bulkOps.length}`);
            return { success: true, message: 'Country data saved successfully' };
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
        const onAbort = () => this.loggerService.warn('Download city aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const nstCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            const nstConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!nstCredentialsDoc || !nstCredentialsDoc?.ACTOR || !nstCredentialsDoc?.USERNAME || !nstCredentialsDoc?.PASSWORD) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            if (!nstConfigDoc || !nstConfigDoc?.API_URL || !nstConfigDoc?.VERSION) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Common Config does not Exist for this supplier.`);
                return null;
            }
            const supplierCitiesApi = nstConfigDoc.API_URL;
            const apTimeout = nstConfigDoc?.API_REQUEST_TIMEOUT_MIN || commonConfigDoc?.API_REQUEST_TIMEOUT_MIN;
            const countries = await countryModel.find({ IsDownloaded: false }, { countryCode: 1, _id: 0 }).sort({ countryCode: 1 });
            if (!countries.length) {
                this.loggerService.warn('No countries found in the database.');
                return {
                    success: true,
                    message: `No country data found in the database.`,
                };
            }
            this.loggerService.log(`Fetched ${countries.length} countries from database`);
            if (signal.aborted) {
                this.loggerService.warn('City download aborted before downloading city data');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.debug(`Supplier cities API URL: ${supplierCitiesApi}`);
            for (const country of countries) {
                if (signal.aborted) {
                    this.loggerService.warn('City download aborted during country iteration');
                    return { success: false, message: 'Request aborted by client' };
                }
                const countryCode = country.countryCode;
                this.loggerService.log(`Downloading cities for country: ${countryCode}`);
                const timestamp = new Date()
                    .toISOString()
                    .replace(/[-:T.Z]/g, '')
                    .slice(0, 14);
                const xmlRequest = `<?xml version="1.0" encoding="UTF-8"?>
            <envelope>
              <header>
                <actor>${nstCredentialsDoc.ACTOR}</actor>
                <user>${nstCredentialsDoc.USERNAME}</user>
                <password>${nstCredentialsDoc.PASSWORD}</password>
                <version>${nstConfigDoc.VERSION}</version>
                <timestamp>${timestamp}</timestamp>
              </header>
              <query type="cities" product="hotel">  
              <country code="${countryCode}"/>
              </query>
            </envelope>`;
                let supplierCitiesApiResponse;
                supplierCitiesApiResponse = await (0, timming_logger_utils_1.timeExecution)(`${supplierCode} Cities API - ${countryCode}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierCitiesApi,
                    method: 'POST',
                    data: xmlRequest,
                    timeout: apTimeout * 60000,
                    signal,
                }), this.loggerService);
                const citiesJsonData = await (0, xmltojson_utils_1.xmlToJson)(supplierCitiesApiResponse);
                const citiesData = citiesJsonData?.response?.cities?.city;
                if (!Array.isArray(citiesData) || !citiesData.length) {
                    this.loggerService.warn(`No cities found for country: ${countryCode}`);
                    continue;
                }
                const bulkOps = citiesData
                    .map((city) => {
                    const cityCode = city?.code?._value;
                    if (!cityCode)
                        return null;
                    const updatedCity = {
                        ...city,
                        countryCode,
                        lastDownloadTime: new Date().toISOString(),
                        IsDownloaded: false,
                    };
                    return {
                        updateOne: {
                            filter: { 'code._value': cityCode },
                            update: { $set: updatedCity },
                            upsert: true,
                        },
                    };
                })
                    .filter(Boolean);
                if (!bulkOps.length) {
                    this.loggerService.warn('No valid city data to save');
                    continue;
                }
                if (signal.aborted)
                    return { success: false, message: 'Request aborted by client' };
                const result = await cityModel.bulkWrite(bulkOps, { ordered: false });
                this.loggerService.log(`Cities database operation completed: inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, total processed: ${bulkOps.length}`);
            }
            return { success: true, message: 'City data saved successfully' };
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
            const nstCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            const nstConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!nstCredentialsDoc || !nstCredentialsDoc?.ACTOR || !nstCredentialsDoc?.USERNAME || !nstCredentialsDoc?.PASSWORD) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            if (!nstConfigDoc || !nstConfigDoc?.API_URL || !nstConfigDoc?.VERSION) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!commonConfigDoc) {
                this.loggerService.warn(`Common Config does not Exist for this supplier.`);
                return null;
            }
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, nstConfigDoc, commonConfigDoc, nstCredentialsDoc, signal);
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
    async processDownloadHotel(countryModel, cityModel, hotelModel, nstConfigDoc, commonConfigDoc, nstCredentialsDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const citybatchsize = nstConfigDoc.CITY_BATCH_SIZE || commonConfigDoc.CITY_BATCH_SIZE;
        const apiTimeOut = nstConfigDoc.API_REQUEST_TIMEOUT_MIN || commonConfigDoc.API_REQUEST_TIMEOUT_MIN;
        let success = true;
        try {
            const countriesToProcess = await countryModel.find({ IsDownloaded: false }, { countryCode: 1, _id: 0 }).sort({ countryCode: 1 });
            this.loggerService.log(`Countries to download: ${countriesToProcess.length}`);
            if (!countriesToProcess.length) {
                this.loggerService.log('No countries found to download hotel codes process.');
                return false;
            }
            for (const { countryCode } of countriesToProcess) {
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted during country code processing.');
                    return false;
                }
                this.loggerService.log(`Starting processing hotel codes for country: ${countryCode}`);
                const cities = await cityModel.find({ countryCode, IsDownloaded: false }).sort({ 'code._value': 1 });
                if (signal.aborted) {
                    this.loggerService.warn('Hotel download aborted after fetching cities');
                    return false;
                }
                if (!cities.length) {
                    this.loggerService.log(`No downloadable cities found for country ${countryCode}.`);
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
                            return { city, aborted: true };
                        }
                        try {
                            const supplierHotelApi = `${nstConfigDoc?.API_URL}`;
                            const timestamp = new Date()
                                .toISOString()
                                .replace(/[-:T.Z]/g, '')
                                .slice(0, 14);
                            const xmlRequest = `
                 <?xml version="1.0" encoding="UTF-8"?>  
                <envelope>  
                 <header>  
                  <actor>${nstCredentialsDoc.ACTOR}</actor>     
                  <user>${nstCredentialsDoc.USERNAME}</user>
                  <password>${nstCredentialsDoc.PASSWORD}</password>
                  <version>${nstConfigDoc.VERSION}</version>
                  <timestamp>${timestamp}</timestamp>
               </header>  
               <query type="hotels" product="hotel">  
               <city code="${city.code._value}"/>  
               </query>  
               </envelope>`;
                            let supplierHotelApiResponse;
                            supplierHotelApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Codes API for city ${city.code._value}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: supplierHotelApi,
                                method: 'POST',
                                data: xmlRequest,
                                timeout: apiTimeOut * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelCodesJsonData = await (0, xmltojson_utils_1.xmlToJson)(supplierHotelApiResponse);
                            const hotelsCodesRaw = hotelCodesJsonData?.response?.hotels?.hotel;
                            const hotelsCodeArray = Array.isArray(hotelsCodesRaw) ? hotelsCodesRaw : hotelsCodesRaw ? [hotelsCodesRaw] : [];
                            const rawHotelCodes = hotelsCodeArray.map((h) => h?.id?._value || h?.id).filter((code) => code != null && String(code).trim() !== '');
                            this.loggerService.log(`Fetched ${rawHotelCodes.length}  hotel codes for city ${city.code._value} from supplier API`);
                            const hotelCodes = [...new Set(rawHotelCodes.map(String))];
                            this.loggerService.log(`Fetched ${hotelCodes.length} unique hotel codes for city ${city.code._value}`);
                            return { city, hotelCodes, fetchSuccess: true };
                        }
                        catch (err) {
                            this.loggerService.error(`Error fetching hotel codes for city ${city.code._value}: ${err.message}`);
                            return { city, fetchSuccess: false };
                        }
                    }));
                    const bulkOps = results
                        .map((r) => {
                        if (r.status !== 'fulfilled')
                            return null;
                        const { city, hotelCodes, fetchSuccess } = r.value;
                        if (fetchSuccess) {
                            return {
                                updateOne: {
                                    filter: { 'code._value': city.code._value },
                                    update: {
                                        $set: {
                                            hotelCodes,
                                        },
                                    },
                                },
                            };
                        }
                        success = false;
                        return {
                            updateOne: {
                                filter: { 'code._value': city.code._value },
                                update: {
                                    $set: {
                                        IsDownloaded: false,
                                    },
                                },
                            },
                        };
                    })
                        .filter(Boolean);
                    if (bulkOps.length) {
                        const start = Date.now();
                        await cityModel.bulkWrite(bulkOps, { ordered: false });
                        this.loggerService.log(`Bulk upserted hotel codes for ${bulkOps.length} cities in ${Date.now() - start} ms`);
                    }
                    this.loggerService.log(`Finished batch ${i + 1}/${cityBatches.length} for country ${countryCode}`);
                }
                const hotelDetailsSuccess = await this.processHotelDetailsForCountry(countryCode, cityModel, hotelModel, nstConfigDoc, commonConfigDoc, nstCredentialsDoc, signal);
                if (!hotelDetailsSuccess) {
                    success = false;
                }
                await countryModel.updateOne({ countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: new Date().toISOString() } });
                this.loggerService.log(`Updated IsDownloaded and lastDownloadTime for country ${countryCode}`);
            }
            this.loggerService.log('--- Finished processing all countries ---');
            return success;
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
    async processHotelDetailsForCountry(countryCode, cityModel, hotelModel, nstConfigDoc, commonConfigDoc, nstCredentialsDoc, signal) {
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const apiTimeOut = nstConfigDoc.API_REQUEST_TIMEOUT_MIN || commonConfigDoc.API_REQUEST_TIMEOUT_MIN;
        const hotelCodeBatchSize = nstConfigDoc.HOTEL_CODE_BATCH_SIZE || commonConfigDoc.HOTEL_CODE_BATCH_SIZE;
        const countryInvalidHotelCodes = [];
        const countryFailedHotelCodes = [];
        try {
            const citiesWithHotelCodes = await cityModel.find({ countryCode, IsDownloaded: false }).sort({ 'code._value': 1 });
            this.loggerService.log(`Starting processing hotel details for country: ${countryCode}`);
            if (signal.aborted) {
                this.loggerService.warn('Hotel details download aborted after fetching cities with hotel codes');
                return false;
            }
            for (const city of citiesWithHotelCodes) {
                let allCityBatchesSuccessful = true;
                const cityInvalidHotelCodes = [];
                const cityFailedHotelCodes = [];
                if (!Array.isArray(city.hotelCodes) || city.hotelCodes.length === 0) {
                    this.loggerService.log(`No hotel codes found for city ${city.code._value} - skipping.`);
                    await cityModel.updateOne({ 'code._value': city.code._value }, { $set: { lastDownloadTime: new Date().toISOString(), IsDownloaded: true } });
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
                            return null;
                        }
                        if (!this.isValidHotelCode(hotelCode)) {
                            cityInvalidHotelCodes.push(hotelCode);
                            countryInvalidHotelCodes.push(hotelCode);
                            this.loggerService.warn(`[INVALID HOTEL CODE] hotelCode=${hotelCode} | city=${city.code._value}`);
                            return null;
                        }
                        try {
                            const timestamp = new Date()
                                .toISOString()
                                .replace(/[-:T.Z]/g, '')
                                .slice(0, 14);
                            const xmlRequest = `
                <?xml version="1.0" encoding="UTF-8"?>
                <envelope>
                  <header>
                    <actor>${nstCredentialsDoc.ACTOR}</actor>
                    <user>${nstCredentialsDoc.USERNAME}</user>
                    <password>${nstCredentialsDoc.PASSWORD}</password>
                    <version>${nstConfigDoc.VERSION}</version>
                    <timestamp>${timestamp}</timestamp>
                  </header>
                  <query type="details" product="hotel">
                    <hotel id="${hotelCode}"/>
                  </query>
                </envelope>`;
                            const supplierHotelResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel Details API for hotel ${hotelCode} in city ${city.code._value}`, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                                url: nstConfigDoc.API_URL,
                                method: 'POST',
                                data: xmlRequest,
                                timeout: apiTimeOut * 60000,
                                signal: localController.signal,
                            }), this.loggerService);
                            const hotelDetailsJson = await (0, xmltojson_utils_1.xmlToJson)(supplierHotelResponse);
                            const hotelDetailsRaw = hotelDetailsJson?.response;
                            if (!hotelDetailsRaw || !hotelDetailsRaw.id?._value) {
                                cityInvalidHotelCodes.push(hotelCode);
                                countryInvalidHotelCodes.push(hotelCode);
                                this.loggerService.warn(`[NULL HOTEL DETAILS] hotelCode=${hotelCode} | city=${city.code._value}`);
                                return null;
                            }
                            const flattenValue = (obj) => {
                                const result = {};
                                for (const key in obj) {
                                    if (obj[key]?._value !== undefined) {
                                        result[key] = obj[key]._value;
                                    }
                                    else {
                                        result[key] = obj[key];
                                    }
                                }
                                return result;
                            };
                            const hotelDetails = flattenValue(hotelDetailsRaw);
                            return { hotelCode, hotelDetails: hotelDetails };
                        }
                        catch (err) {
                            this.loggerService.error(`Error fetching hotel details for hotel ${hotelCode}: ${err.message}`);
                            cityFailedHotelCodes.push(hotelCode);
                            countryFailedHotelCodes.push(hotelCode);
                            cityInvalidHotelCodes.push(hotelCode);
                            countryInvalidHotelCodes.push(hotelCode);
                            return null;
                        }
                    }));
                    const bulkOps = batchResults.filter((r) => r.status === 'fulfilled' && r.value?.hotelDetails)
                        .map((r) => {
                        const id = r.value.hotelDetails.id;
                        r.value.hotelDetails.MID_G = '';
                        r.value.hotelDetails.MID_V = '';
                        return {
                            updateOne: {
                                filter: { id },
                                update: { $set: r.value.hotelDetails },
                                upsert: true,
                            },
                        };
                    })
                        .filter(Boolean);
                    if (bulkOps.length > 0) {
                        const start = Date.now();
                        await hotelModel.bulkWrite(bulkOps, { ordered: false });
                        this.loggerService.log(`Bulk upserted ${bulkOps.length} hotel details for city ${city.code._value} in ${Date.now() - start} ms`);
                    }
                    batchResults.forEach((result) => {
                        if (result.status === 'rejected' || !result.value)
                            allCityBatchesSuccessful = false;
                    });
                }
                if (allCityBatchesSuccessful) {
                    await cityModel.updateOne({ 'code._value': city.code._value }, { $set: { lastDownloadTime: new Date().toISOString(), IsDownloaded: true } });
                }
                if (cityInvalidHotelCodes.length)
                    this.loggerService.warn(`City ${city.code._value} | Invalid/Null hotel codes: [${cityInvalidHotelCodes.join(', ')}]`);
                if (cityFailedHotelCodes.length)
                    this.loggerService.warn(`City ${city.code._value} | Failed hotel codes: [${cityFailedHotelCodes.join(', ')}]`);
            }
            if (countryInvalidHotelCodes.length)
                this.loggerService.warn(`Country ${countryCode} | Invalid/Null hotel codes: [${countryInvalidHotelCodes.join(', ')}]`);
            if (countryFailedHotelCodes.length)
                this.loggerService.warn(`Country ${countryCode} | Failed hotel codes: [${countryFailedHotelCodes.join(', ')}]`);
            this.loggerService.log(`Finished processing hotel details for country: ${countryCode}`);
            return true;
        }
        catch (error) {
            if (error.name === 'AbortError' || signal.aborted) {
                this.loggerService.warn('Hotel details download aborted due to abort error in NST processHotelDetailsForCountry');
                return false;
            }
            this.loggerService.error(`Error in NST processHotelDetailsForCountry: ${error.message}`);
            return false;
        }
    }
};
exports.NstDownloadService = NstDownloadService;
exports.NstDownloadService = NstDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], NstDownloadService);
//# sourceMappingURL=download.service.js.map