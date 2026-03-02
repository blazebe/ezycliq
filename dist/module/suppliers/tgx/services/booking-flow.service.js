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
exports.TgBookingFlowService = void 0;
const build_supplier_request_utils_1 = require("./../utils/build-supplier-request.utils");
const hotel_search_response_maper_1 = require("./../utils/hotel-search-response.maper");
const common_1 = require("@nestjs/common");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const search_request_parse_utils_1 = require("./../../../hotel/utils/search-request-parse.utils");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const app_constants_1 = require("../../../../common/constants/app.constants");
const retrieval_services_1 = require("./retrieval.services");
const is_search_log_enabled_1 = require("./../../../../common/utils/is-search-log-enabled");
let TgBookingFlowService = class TgBookingFlowService {
    loggerService;
    searchRequestParseUtils;
    tgRetrievalService;
    databaseService;
    constructor(loggerService, searchRequestParseUtils, tgRetrievalService, databaseService) {
        this.loggerService = loggerService;
        this.searchRequestParseUtils = searchRequestParseUtils;
        this.tgRetrievalService = tgRetrievalService;
        this.databaseService = databaseService;
    }
    async hotelSearch(searchCriteria, supplierCode, clientCode, accessCode) {
        if (!accessCode) {
            this.loggerService.warn(`Access Code is not provided in Search request.`);
            return null;
        }
        this.loggerService.log("Starting Hotel Availability Search Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const hotelCodes = await this.searchRequestParseUtils.getHotelCodes(supplierCode, searchCriteria, accessCode, clientCode);
            if (!hotelCodes || !hotelCodes?.length) {
                this.loggerService.warn("No hotel codes are found for this city.");
                return null;
            }
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.APIKEY || !supplierCredentialsDocs?.CLIENT || supplierCredentialsDocs?.TEST_MODE === undefined) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.APIURL || !supplierConfigDocs?.SEARCH_TIMEOUT || !supplierConfigDocs?.LANG_CODE) {
                this.loggerService.warn(`Search Configuration doesnt exists for this supplier.`);
                return null;
            }
            const hotelCodesBatch = await (0, batch_utils_1.batchdata)(hotelCodes, Number(supplierConfigDocs?.HOTEL_THREAD || "200"));
            this.loggerService.log(`Created ${hotelCodesBatch?.length} hotel code batches`);
            const enabledLog = (0, is_search_log_enabled_1.isSearchLogEnabled)(supplierConfigDocs?.SEARCH_LOG_FOR_CLIENT, clientCode);
            this.loggerService.log(`Building Supplier Request to Search Available Hotels.`);
            const supplierRequests = hotelCodesBatch.map((hotelBatch, i) => {
                const supplierRequest = (0, build_supplier_request_utils_1.buildSupplierSearchRequest)(searchCriteria, hotelBatch, supplierConfigDocs, supplierConfig, supplierCredentialsDocs);
                this.loggerService.log(`Supplier Request: { "query": ${JSON.stringify(supplierRequest?.query?.replace(new RegExp(supplierCredentialsDocs?.CLIENT, "g"), "****CLIENT_HIDDEN****"))}}`);
                return (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierConfigDocs?.APIURL,
                    method: "POST",
                    data: supplierRequest,
                    timeout: Number(supplierConfigDocs?.SEARCH_TIMEOUT) * 1000,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Apikey ${supplierCredentialsDocs.APIKEY}`,
                    },
                });
            });
            const startTime = Date.now();
            this.loggerService.debug(`Starting parallel fetch: Supplier Response + Hotel Static Data`);
            const [supplierResults, hotelStaticData] = await Promise.all([
                (async () => {
                    const supplierStart = Date.now();
                    this.loggerService.debug(`Resolving Supplier Responses started`);
                    const results = await Promise.allSettled(supplierRequests);
                    const supplierEnd = Date.now();
                    this.loggerService.debug(`Resolving Supplier Responses finished in ${supplierEnd - supplierStart}ms`);
                    return results;
                })(),
                (async () => {
                    const staticStart = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data started`);
                    const staticData = await this.tgRetrievalService.getHotelsByHotelCodes(supplierCode, hotelCodes, accessCode, clientCode);
                    const staticEnd = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data finished in ${staticEnd - staticStart}ms`);
                    return staticData;
                })()
            ]);
            const endTime = Date.now();
            this.loggerService.debug(`Both parallel async task completed in ${endTime - startTime}ms`);
            if (enabledLog)
                this.loggerService.log(`Supplier Response: `, supplierResults);
            if (!hotelStaticData || !hotelStaticData?.length) {
                this.loggerService.warn("Hotel Static Data Not found for this city..");
                return null;
            }
            supplierResults.filter((r) => r.status === "rejected").forEach((r, index) => {
                this.loggerService.warn(`Batch ${index + 1} failed: ${r.reason?.message}`);
            });
            const supplierResponse = supplierResults.filter((r) => r.status === "fulfilled").map((r) => r.value);
            if (!supplierResponse || !supplierResponse?.length) {
                this.loggerService.warn("Error occured in Supplier Response");
                return null;
            }
            const hotelList = [];
            supplierResponse.forEach((res, index) => {
                if (!res) {
                    this.loggerService.warn(`Error occurred while getting supplier response for chunk request: ${index + 1}.`);
                    return null;
                }
                const warnings = res?.data?.hotelX?.search?.warnings;
                if (warnings && warnings.length > 0) {
                    warnings.forEach((warn) => { this.loggerService.warn(`Supplier warning in chunk ${index + 1}: ${warn.description}`); });
                }
                if (!res?.data?.hotelX?.search?.options || res.data.hotelX.search.options.length === 0) {
                    this.loggerService.warn(`No hotels available in supplier response for chunk ${index + 1}.`);
                }
                else
                    hotelList.push(...res.data.hotelX.search.options);
            });
            if (!hotelList?.length) {
                this.loggerService.warn("No hotels found in supplier response");
                return null;
            }
            this.loggerService.log(`Supplier Response Got Successfully for all the batches.`);
            this.loggerService.log(`Total Supplier Hotel Response: ${hotelList?.length}`);
            this.loggerService.log(`Building Common Response..`);
            const countryCode = searchCriteria?.Supplier?.CountryCode;
            const response = (0, hotel_search_response_maper_1.mapToCommonResponse)(hotelList, supplierConfig, hotelStaticData, countryCode, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`There are no any hotels are available for this search request.`);
                return null;
            }
            this.loggerService.log(`HOTEL-API Total Hotels in Search Response: ${response?.length}`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in hotelSearch: ${error.message || error}`);
            return null;
        }
    }
    async hotelReview(searchCriteria, supplierCode, accessCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelPreBooking(searchCriteria, supplierCode, accessCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelBooking(searchCriteria, supplierCode, accessCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelCancellation(searchCriteria, supplierCode, accessCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelBookingDetails(searchCriteria, supplierCode, accessCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelCancellationCharge(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
};
exports.TgBookingFlowService = TgBookingFlowService;
exports.TgBookingFlowService = TgBookingFlowService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [logger_service_1.LoggerService,
        search_request_parse_utils_1.SearchRequestParseUtils,
        retrieval_services_1.TgRetrievalService, Object])
], TgBookingFlowService);
//# sourceMappingURL=booking-flow.service.js.map