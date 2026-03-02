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
exports.MgbBookingFlowService = void 0;
const build_supplier_request_utils_1 = require("./../utils/build-supplier-request.utils");
const hotel_search_response_maper_1 = require("./../utils/hotel-search-response.maper");
const common_1 = require("@nestjs/common");
const third_party_api_utils_1 = require("../../../../common/utils/third-party-api-utils");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const retrieval_service_1 = require("./retrieval.service");
const is_search_log_enabled_1 = require("./../../../../common/utils/is-search-log-enabled");
const verify_search_criteria_utils_1 = require("../utils/verify-search-criteria.utils");
let MgbBookingFlowService = class MgbBookingFlowService {
    databaseService;
    loggerService;
    mgbRetrievalService;
    constructor(databaseService, loggerService, mgbRetrievalService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.mgbRetrievalService = mgbRetrievalService;
    }
    async hotelSearch(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting hotel Availability Search Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const searchRequestType = (0, verify_search_criteria_utils_1.getSearchTarget)(searchCriteria, this.loggerService);
            if (!searchRequestType)
                return null;
            const isValidSearch = (0, verify_search_criteria_utils_1.verifySearchCriteria)(searchCriteria);
            if (isValidSearch !== true) {
                this.loggerService.warn(`Invalid Supplier search criteria: ${isValidSearch}`);
                return null;
            }
            this.loggerService.log("Supplier Search Criteria Verify Successfully.");
            this.loggerService.log(`Executing the HotelSearch Process on the Basis of ${searchRequestType.type}: ${searchRequestType.codes?.join(",")}.`);
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.USERNAME || !supplierCredentialsDocs?.PASSWORD || !supplierCredentialsDocs?.AGENCY_CODE) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.SEARCH_TIMEOUT || !supplierConfigDocs?.LANG_CODE) {
                this.loggerService.warn(`Search Configurations doesnt exists for this supplier.`);
                return null;
            }
            const enabledLog = (0, is_search_log_enabled_1.isSearchLogEnabled)(supplierConfigDocs?.SEARCH_LOG_FOR_CLIENT, clientCode);
            this.loggerService.log(`Building Supplier Request to Search Available Hotels.`);
            const supplierRequest = (0, build_supplier_request_utils_1.buildSupplierSearchRequest)(searchCriteria, searchRequestType, supplierCredentialsDocs, supplierConfigDocs?.LANG_CODE, supplierConfig?.Currency);
            this.loggerService.debug(`Supplier API to Search Available Hotels: ${supplierConfigDocs?.BASE_URL}Hotel/SearchHotel`);
            this.loggerService.debug(`Supplier Request: `, { ...supplierRequest, Login: {} });
            const startTime = Date.now();
            this.loggerService.debug(`Starting parallel fetch: Supplier Response + Hotel Static Data`);
            const [supplierResults, hotelStaticData] = await Promise.all([
                (async () => {
                    const supplierStart = Date.now();
                    this.loggerService.debug(`Resolving Supplier Responses Started`);
                    const results = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                        url: `${supplierConfigDocs?.BASE_URL}Hotel/SearchHotel`,
                        method: "POST",
                        data: supplierRequest,
                        timeout: Number(supplierConfigDocs?.SEARCH_TIMEOUT) * 1000,
                        headers: {
                            "Content-Type": "application/json",
                            "Accept": `application/json`,
                        },
                    });
                    const supplierEnd = Date.now();
                    this.loggerService.debug(`Resolving Supplier Responses finished in ${supplierEnd - supplierStart}ms`);
                    return results;
                })(),
                (async () => {
                    const staticStart = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data started`);
                    let staticData;
                    if (searchRequestType.type == "HOTEL") {
                        this.loggerService.log(`Fetching HotelStatic Data on the basis of HotelCodes: ${searchRequestType.codes?.join(",")}`);
                        staticData = await this.mgbRetrievalService.getHotelsByHotelCodes(supplierCode, searchRequestType.codes);
                    }
                    else {
                        this.loggerService.log(`Fetching HotelStatic data on the basis of CityCode: ${searchRequestType.codes?.join(",")}`);
                        staticData = await this.mgbRetrievalService.getHotels(supplierCode, searchRequestType.codes);
                    }
                    const staticEnd = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data finished in ${staticEnd - staticStart}ms`);
                    return staticData;
                })()
            ]);
            const endTime = Date.now();
            this.loggerService.debug(`Both parallel async task completed in ${endTime - startTime}ms`);
            if (enabledLog)
                this.loggerService.log(`Supplier Response for HotelSearch: `, supplierResults);
            if (!supplierResults || !supplierResults?.status) {
                this.loggerService.warn(`Supplier Response failed: ${supplierResults?.errorMessage}`);
                return null;
            }
            if (!supplierResults?.hotels || !supplierResults?.hotels?.hotel?.length) {
                this.loggerService.warn(`No hotels found in supplier Response.`);
                return null;
            }
            if (!hotelStaticData || !hotelStaticData?.length) {
                this.loggerService.warn("Hotel Static Data Not found.");
                return null;
            }
            this.loggerService.log(`Supplier Response Got Successfully.`);
            this.loggerService.log(`Total Supplier Hotel Response: ${supplierResults?.noOfHotels || supplierResults?.hotels?.hotel?.length}`);
            this.loggerService.log(`Building Common Response..`);
            const response = (0, hotel_search_response_maper_1.mapToCommonResponse)(supplierResults, supplierConfig, hotelStaticData, this.loggerService);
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
exports.MgbBookingFlowService = MgbBookingFlowService;
exports.MgbBookingFlowService = MgbBookingFlowService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        retrieval_service_1.MgbRetrievalService])
], MgbBookingFlowService);
//# sourceMappingURL=booking-flow.service.js.map