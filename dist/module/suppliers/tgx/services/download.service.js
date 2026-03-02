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
exports.TgDownloadService = void 0;
const common_1 = require("@nestjs/common");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const supplier_prefix_service_1 = require("./supplier-prefix.service");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
const normalize_name_utils_1 = require("../../../../common/utils/normalize-name-utils");
const timming_logger_utils_1 = require("../../../../common/utils/timming-logger-utils");
let TgDownloadService = class TgDownloadService {
    databaseService;
    loggerService;
    supplierPrefixService;
    constructor(databaseService, loggerService, supplierPrefixService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.supplierPrefixService = supplierPrefixService;
    }
    async downloadCountry(supplierCode, signal, clientCode, accessCode) {
        this.loggerService.log(`Starting Country download for supplierCode: ${supplierCode} : ${accessCode}`);
        try {
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                return {
                    success: false,
                    message: 'Access Code is not passed in headers or Invalid Access Code or Access Code is not active.',
                };
            }
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_COUNTRY`]);
            await countryModel.updateMany({}, { $set: { IsDownloaded: false, lastDownloadTime: new Date().toISOString() } });
            this.loggerService.log('Country data update completed successfully.');
            return {
                success: true,
                message: 'Country data update process completed successfully.',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('Country update aborted during fetching and saving country data. ');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during country data update', error.stack || error.message);
            return null;
        }
    }
    async downloadCity(supplierCode, signal, clientCode, accessCode) {
        this.loggerService.log(`Starting city download for supplierCode: ${supplierCode} : ${accessCode}`);
        try {
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                return {
                    success: false,
                    message: 'Access Code is not passed in headers or Invalid Access Code or Access Code is not active.',
                };
            }
            const tgConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            if (!tgConfigDoc || !tgConfigDoc.APIURL || !tgConfigDoc.CITY_MAXSIZE) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const tgCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!tgCredentialsDoc || !tgCredentialsDoc.APIKEY) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            const supplierApi = tgConfigDoc.APIURL;
            const supplierAuth = tgCredentialsDoc.APIKEY;
            const supplierCitiesMaxSize = tgConfigDoc.CITY_MAXSIZE || 500;
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_CITY`]);
            const headers = {
                'Content-Type': 'application/json',
                'Accept-Encoding': 'gzip, deflate',
                'Authorization': `Apikey ${supplierAuth}`,
            };
            let token = "";
            let hasNextPage = true;
            while (hasNextPage) {
                const data = {
                    query: `query { hotelX { destinations( token: "${token}" criteria: { access:"${accessCode}", maxSize: ${supplierCitiesMaxSize} }, relay:{}) { token pageInfo{ endCursor hasNextPage hasPreviousPage startCursor } edges { cursor node { code destinationData { code available destinationLeaf parent type texts { language text } } error { code type description } createdAt updatedAt } } } } }`,
                    variables: {}
                };
                let supplierCityApiResponse;
                try {
                    supplierCityApiResponse = await (0, timming_logger_utils_1.timeExecution)(`City API call `, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                        url: supplierApi,
                        method: 'POST',
                        data,
                        headers,
                        signal,
                    }), this.loggerService);
                }
                catch (error) {
                    if (error.name === 'AbortError' || signal.aborted) {
                        this.loggerService.warn('Download city aborted by client during city data fetch from the API.');
                        return { success: false, message: 'Request aborted by client' };
                    }
                    throw error;
                }
                const destinations = supplierCityApiResponse?.data?.hotelX?.destinations;
                const cities = destinations?.edges || [];
                if (!cities.length) {
                    this.loggerService.warn('No cities data found from the supplier api.');
                    break;
                }
                this.loggerService.log(`Fetched Cities in the current page: ${cities.length}`);
                const cityData = cities.map((edge) => ({
                    cursor: edge.cursor,
                    code: edge.node.code,
                    destinationData: edge.node.destinationData,
                    lastDownload: new Date().toISOString(),
                    createdAt: edge.node.createdAt,
                    updatedAt: edge.node.updatedAt
                }));
                const bulkSaveData = cityData.map(city => ({
                    updateOne: {
                        filter: { 'destinationData.code': city.destinationData.code },
                        update: { $set: city },
                        upsert: true
                    }
                }));
                const batchStart = Date.now();
                await cityModel.bulkWrite(bulkSaveData, { ordered: false });
                const batchDuration = Date.now() - batchStart;
                this.loggerService.log(`Saved ${bulkSaveData.length} city data in ${batchDuration} ms.`);
                token = destinations.token;
                hasNextPage = token !== "";
            }
            this.loggerService.log('City data download completed successfully.');
            return {
                success: true,
                message: 'City data download process completed successfully.',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('City download aborted during fetching and saving cities data. ');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during city data download', error.stack || error.message);
            return null;
        }
    }
    async downloadHotel(supplierCode, signal, clientCode, accessCode) {
        this.loggerService.log(`Starting Hotel download for supplierCode: ${supplierCode}: ${accessCode}`);
        try {
            const supplierName = await this.supplierPrefixService.generateSupplierNamePrefix(accessCode, supplierCode, clientCode);
            if (!supplierName) {
                return {
                    success: false,
                    message: 'Access Code is not passed in headers or Invalid Access Code or Access Code is not activated.',
                };
            }
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_COUNTRY`]);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_CITY`]);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection[`${supplierName}_HOTELS`]);
            const tgConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
            const tgCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!tgConfigDoc || !tgConfigDoc.APIURL || !tgConfigDoc.CITY_MAXSIZE || !tgConfigDoc.HOTEL_MAXSIZE) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            if (!tgCredentialsDoc || !tgCredentialsDoc.APIKEY) {
                this.loggerService.warn(`Download Credentials does not Exist for this supplier.`);
                return null;
            }
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, signal, tgConfigDoc, tgCredentialsDoc, accessCode);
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
                this.loggerService.warn('Hotel download aborted during exception');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during hotel details data download', error.stack || error.message);
            return null;
        }
    }
    async processDownloadHotel(countryModel, cityModel, hotelModel, signal, tgConfigDoc, tgCredentialsDoc, accessCode) {
        const supplierApi = tgConfigDoc.APIURL;
        const supplierAuth = tgCredentialsDoc.APIKEY;
        const supplierHotelMaxSize = tgConfigDoc.HOTEL_MAXSIZE || 500;
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const currentUtcTime = new Date().toISOString();
        let success = false;
        try {
            const countriesToProcess = await countryModel.find({ IsDownloaded: false }, { countryCode: 1, _id: 0 }).sort({ countryCode: 1 });
            if (!countriesToProcess.length)
                return false;
            const headers = {
                'Content-Type': 'application/json',
                'Accept-Encoding': 'gzip, deflate',
                'Authorization': `Apikey ${supplierAuth}`,
            };
            for (const { countryCode } of countriesToProcess) {
                this.loggerService.log(`--- Processing country: ${countryCode} ---`);
                this.loggerService.log(`Start processing hotel codes for country ${countryCode}`);
                if (signal.aborted)
                    return false;
                let token = "";
                let hasNextPage = true;
                const aggregatedHotelDataByCity = new Map();
                while (hasNextPage) {
                    const data = {
                        "query": `query { hotelX { hotels(criteria: {access:\"${accessCode}\", maxSize:${supplierHotelMaxSize}, countries: [\"${countryCode}\"] }, token:\"${token}\", relay: {}) { token edges { node { hotelData { hotelCode location { closestDestination { code } } } } } } } }`,
                        "variables": {}
                    };
                    let supplierHotelCodeApiResponse;
                    try {
                        supplierHotelCodeApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel codes API call `, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                            url: supplierApi,
                            method: 'POST',
                            data,
                            headers,
                            signal: localController.signal,
                        }), this.loggerService);
                    }
                    catch (error) {
                        if (error.name === 'AbortError' || signal.aborted) {
                            this.loggerService.warn('Download hotel aborted by client during hotel data fetch.');
                            throw error;
                        }
                        this.loggerService.error(`Error fetching hotel data for country ${countryCode}: ${error.message}`);
                        throw error;
                    }
                    const hotels = supplierHotelCodeApiResponse?.data?.hotelX?.hotels?.edges || [];
                    if (!hotels.length) {
                        this.loggerService.log(`No hotel code found for country ${countryCode}.`);
                        await countryModel.updateOne({ countryCode: countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: currentUtcTime } });
                        this.loggerService.log(`Updated IsDownloaded and updated lastDownloadTime for country: ${countryCode}. `);
                        continue;
                    }
                    for (const edge of hotels) {
                        const hotelCode = edge?.node?.hotelData?.hotelCode;
                        const closestDestinationCode = edge?.node?.hotelData?.location?.closestDestination?.code;
                        if (!closestDestinationCode) {
                            continue;
                        }
                        if (!aggregatedHotelDataByCity.has(closestDestinationCode)) {
                            aggregatedHotelDataByCity.set(closestDestinationCode, []);
                        }
                        aggregatedHotelDataByCity.get(closestDestinationCode).push(hotelCode);
                    }
                    token = supplierHotelCodeApiResponse.data.hotelX.hotels.token || "";
                    hasNextPage = token == "" ? false : true;
                }
                for (const [cityDestinationCode, hotelCodes] of aggregatedHotelDataByCity.entries()) {
                    if (signal.aborted)
                        return false;
                    await cityModel.updateMany({ "destinationData.code": cityDestinationCode }, { $set: { hotelCodes, lastHotelDownload: currentUtcTime } });
                }
                this.loggerService.log(`Finished processing hotel codes for country ${countryCode}`);
                const hotelDetailsSuccess = await this.processHotelDetailsForCountry(countryCode, hotelModel, signal, tgConfigDoc, tgCredentialsDoc, accessCode);
                await countryModel.updateOne({ countryCode }, { $set: { IsDownloaded: true, lastDownloadTime: currentUtcTime } });
                success = true;
            }
            return success;
        }
        catch (error) {
            if (signal.aborted)
                return false;
            throw error;
        }
    }
    async processHotelDetailsForCountry(countryCode, hotelModel, signal, tgConfigDoc, tgCredentialsDoc, accessCode) {
        const supplierApi = tgConfigDoc.APIURL;
        const supplierAuth = tgCredentialsDoc.APIKEY;
        const supplierHotelMaxSize = tgConfigDoc.HOTEL_MAXSIZE || 500;
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        const currentUtcTime = new Date().toISOString();
        this.loggerService.log(`Start processing hotel details for country ${countryCode}`);
        const headers = {
            'Content-Type': 'application/json',
            'Accept-Encoding': 'gzip, deflate',
            'Authorization': `Apikey ${supplierAuth}`,
        };
        let token = "";
        let hasNextPage = true;
        let success = false;
        try {
            while (hasNextPage) {
                const data = {
                    "query": `query { hotelX { hotels(criteria: {access:\"${accessCode}\", countries: [\"${countryCode}\"], maxSize: ${supplierHotelMaxSize}}, token:\"${token}\", relay: {}) { pageInfo { startCursor hasNextPage hasPreviousPage endCursor } count token edges { cursor node { code hotelData { hotelCodeSupplier hotelCode hotelName medias { type url } giataData { updatedAt source href } categoryCode exclusiveDeal rank location { city address zipCode state country coordinates { latitude longitude } closestDestination { code available texts { text language } type parent } } contact { email telephone fax web } propertyType { propertyCode name } descriptions { type texts { language text } } rooms { edges { node { code roomData { code roomCode texts { text language } allAmenities { edges { node { amenityData { code amenityCode texts { text } } } } } } } } } allAmenities { edges { node { amenityData { code amenityCode texts { language text } type } } } } } adviseMessage(level: ERROR) { code description level external { code message } correlationID } createdAt updatedAt } } } } }`,
                    "variables": {}
                };
                let supplierHotelDetailsApiResponse;
                try {
                    supplierHotelDetailsApiResponse = await (0, timming_logger_utils_1.timeExecution)(`Hotel details API call `, () => (0, third_party_api_utils_1.fetchDataFromUrl)({
                        url: supplierApi,
                        method: 'POST',
                        data,
                        headers,
                        signal: localController.signal,
                    }), this.loggerService);
                }
                catch (error) {
                    if (error.name === 'AbortError' || signal.aborted) {
                        this.loggerService.warn('Hotel download aborted by client during hotel data fetch.');
                        return false;
                    }
                    throw error;
                }
                const hotels = supplierHotelDetailsApiResponse?.data?.hotelX?.hotels?.edges || [];
                if (hotels.length === 0) {
                    this.loggerService.log(`No hotel data found for country: ${countryCode}`);
                    break;
                }
                const bulkOps = hotels.map((edge) => {
                    const node = edge.node;
                    if (node?.hotelData) {
                        if (typeof node.hotelData.hotelName === 'string') {
                            node.hotelData.hotelName = (0, normalize_name_utils_1.normalizeText)(node.hotelData.hotelName);
                        }
                        const closestDest = node.hotelData?.location;
                        if (closestDest && typeof closestDest.city === 'string') {
                            closestDest.city = (0, normalize_name_utils_1.normalizeText)(closestDest.city);
                        }
                    }
                    return {
                        updateOne: {
                            filter: { code: edge.node.code },
                            update: {
                                $set: {
                                    code: edge.node.code,
                                    hotelData: edge.node.hotelData,
                                    lastDownload: currentUtcTime,
                                    createdAt: edge.node.createdAt,
                                    updatedAt: edge.node.updatedAt,
                                }
                            },
                            upsert: true
                        }
                    };
                });
                if (bulkOps.length) {
                    await hotelModel.bulkWrite(bulkOps, { ordered: false });
                }
                token = supplierHotelDetailsApiResponse.data.hotelX.hotels.token || "";
                hasNextPage = token == "" ? false : true;
            }
            this.loggerService.log(`Hotel details download process completed for country: ${countryCode}`);
            success = true;
            return success;
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('Hotel download aborted due to signal abort.');
                return false;
            }
            this.loggerService.error(`Error downloading hotel details for country ${countryCode}: ${error.message}`);
            throw error;
        }
    }
};
exports.TgDownloadService = TgDownloadService;
exports.TgDownloadService = TgDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        supplier_prefix_service_1.SupplierPrefixService])
], TgDownloadService);
//# sourceMappingURL=download.service.js.map