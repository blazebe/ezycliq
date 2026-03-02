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
exports.TbohBookingFlowService = void 0;
const buffer_1 = require("buffer");
const build_supplier_request_utils_1 = require("./../utils/build-supplier-request.utils");
const hotel_search_response_maper_1 = require("./../utils/hotel-search-response.maper");
const common_1 = require("@nestjs/common");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const search_request_parse_utils_1 = require("./../../../hotel/utils/search-request-parse.utils");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const verify_search_criteria_utils_1 = require("./../utils/verify-search-criteria.utils");
const app_constants_1 = require("../../../../common/constants/app.constants");
const retrieval_services_1 = require("./retrieval.services");
const is_search_log_enabled_1 = require("./../../../../common/utils/is-search-log-enabled");
let TbohBookingFlowService = class TbohBookingFlowService {
    databaseService;
    loggerService;
    searchRequestParseUtils;
    tbohRetrievalService;
    constructor(databaseService, loggerService, searchRequestParseUtils, tbohRetrievalService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.searchRequestParseUtils = searchRequestParseUtils;
        this.tbohRetrievalService = tbohRetrievalService;
    }
    async hotelSearch(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting hotel Availability Search Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const isValidSearch = (0, verify_search_criteria_utils_1.verifySearchCriteria)(searchCriteria);
            if (isValidSearch !== true) {
                this.loggerService.warn(`Invalid search criteria: ${isValidSearch}`);
                return null;
            }
            this.loggerService.log("Search Criteria Verify successfully.");
            const hotelCodes = await this.searchRequestParseUtils.getHotelCodes(supplierCode, searchCriteria);
            if (!hotelCodes || !hotelCodes?.length) {
                this.loggerService.warn("No hotel codes are found for this city.");
                return null;
            }
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs.USERNAME || !supplierCredentialsDocs.PASSWORD) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.SEARCH_URL || !supplierConfigDocs?.SEARCH_TIMEOUT || supplierConfigDocs?.REFUNDABLE == null || !supplierConfigDocs?.MEAL_TYPE || supplierConfigDocs?.IS_DETAILED_RESPONSE == null) {
                this.loggerService.warn(`Search Configurations doesnt exists for this supplier.`);
                return null;
            }
            const enabledLog = (0, is_search_log_enabled_1.isSearchLogEnabled)(supplierConfigDocs?.SEARCH_LOG_FOR_CLIENT, clientCode);
            const hotelBatchSize = supplierConfigDocs?.HOTEL_THREAD != null ? Number(supplierConfigDocs?.HOTEL_THREAD) : 100;
            const hotelCodesBatch = await (0, batch_utils_1.batchdata)(hotelCodes, hotelBatchSize);
            this.loggerService.log(`Created ${hotelCodesBatch.length} hotel code batches`);
            const encodedCredentials = buffer_1.Buffer.from(`${supplierCredentialsDocs?.USERNAME}:${supplierCredentialsDocs?.PASSWORD}`).toString('base64');
            this.loggerService.log(`Building Supplier Request to Search Available Hotels.`);
            const configValuesForSupplierRequest = {
                IsDetailedResponse: supplierConfigDocs?.IS_DETAILED_RESPONSE,
                ResponseTime: Number(supplierConfigDocs?.SEARCH_TIMEOUT)
            };
            const supplierRequests = hotelCodesBatch.map((hotelBatch, i) => {
                const supplierRequest = (0, build_supplier_request_utils_1.buildSupplierSearchRequest)(searchCriteria, hotelBatch, supplierConfig, configValuesForSupplierRequest);
                this.loggerService.debug(`Supplier Request : `, supplierRequest);
                return (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: supplierConfigDocs?.SEARCH_URL,
                    method: "POST",
                    data: supplierRequest,
                    timeout: Number(supplierConfigDocs?.SEARCH_TIMEOUT) * 1000,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Basic ${encodedCredentials}`,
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
                    const staticData = await this.tbohRetrievalService.getHotelsByHotelCodes(supplierCode, hotelCodes);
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
            if (!supplierResponse) {
                this.loggerService.warn("Error occured in Getting Supplier Response.");
                return null;
            }
            const hotelList = [];
            supplierResponse.forEach((res, index) => {
                if (res?.Status?.Code > 200 || !res?.HotelResult?.length) {
                    this.loggerService.warn(`${res?.Status?.Description} from batch ${index + 1}`);
                }
                else
                    hotelList.push(...res?.HotelResult);
            });
            if (!hotelList?.length) {
                this.loggerService.warn("No hotels found in supplier response");
                return null;
            }
            this.loggerService.log(`Supplier Response Got Successfully For all the batches.`);
            this.loggerService.log(`Total Supplier Hotel Response: ${hotelList?.length}`);
            this.loggerService.log(`Building Common Response..`);
            const countryCode = searchCriteria?.Supplier?.CountryCode;
            const response = (0, hotel_search_response_maper_1.mapToCommonResponse)(hotelList, supplierConfig, hotelStaticData, countryCode, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`There are no any hotels are available for this search request.`);
                return null;
            }
            this.loggerService.log(`Total Hotels Returned in Search Response: ${response?.length}`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in hotelSearch: ${error.message || error}`);
            return null;
        }
    }
    async hotelReview(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelPreBooking(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelBooking(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelCancellation(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelBookingDetails(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelCancellationCharge(searchCriteria, supplierCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
};
exports.TbohBookingFlowService = TbohBookingFlowService;
exports.TbohBookingFlowService = TbohBookingFlowService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        search_request_parse_utils_1.SearchRequestParseUtils,
        retrieval_services_1.TbohRetrievalService])
], TbohBookingFlowService);
//# sourceMappingURL=booking-flow.service.js.map