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
exports.TmkBookingFlowService = void 0;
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
const token_service_1 = require("./token.service");
const hotel_review_response_mapper_1 = require("../utils/hotel-review-response.mapper");
const hotel_prebook_response_maper_1 = require("./../utils/hotel-prebook-response.maper");
const hotel_booking_respone_maper_1 = require("./../utils/hotel-booking-respone.maper");
const hotel_booking_detail_response_maper_1 = require("./../utils/hotel-booking-detail-response.maper");
const hotel_cancellation_response_maper_1 = require("./../utils/hotel-cancellation-response.maper");
const is_search_log_enabled_1 = require("./../../../../common/utils/is-search-log-enabled");
let TmkBookingFlowService = class TmkBookingFlowService {
    databaseService;
    loggerService;
    searchRequestParseUtils;
    tmkRetrievalService;
    tokenService;
    constructor(databaseService, loggerService, searchRequestParseUtils, tmkRetrievalService, tokenService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.searchRequestParseUtils = searchRequestParseUtils;
        this.tmkRetrievalService = tmkRetrievalService;
        this.tokenService = tokenService;
    }
    async hotelSearch(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting hotel Availability Search Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const countryCode = searchCriteria?.Supplier?.CountryCode;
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
            const token = await this.tokenService.fetchToken(supplierCode, clientCode);
            if (!token) {
                this.loggerService.warn(`Something Error occured while token generation.`);
                return null;
            }
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.ORG_ID) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.SEARCH_TIMEOUT || !supplierConfigDocs?.LANG_CODE) {
                this.loggerService.warn(`Search Configurations doesnt exists for this supplier.`);
                return null;
            }
            const enabledLog = (0, is_search_log_enabled_1.isSearchLogEnabled)(supplierConfigDocs?.SEARCH_LOG_FOR_CLIENT, clientCode);
            const hotelBatchSize = supplierConfigDocs?.HOTEL_THREAD != null ? Number(supplierConfigDocs?.HOTEL_THREAD) : 50;
            const hotelCodesBatch = await (0, batch_utils_1.batchdata)(hotelCodes, hotelBatchSize);
            this.loggerService.log(`Created ${hotelCodesBatch?.length} hotel code batches`);
            this.loggerService.log(`Building Supplier Request to Search Available Hotels.`);
            const supplierRequests = hotelCodesBatch.map((hotelBatch, i) => {
                const supplierRequest = (0, build_supplier_request_utils_1.buildSupplierSearchRequest)(searchCriteria, hotelBatch, supplierConfigDocs?.LANG_CODE);
                this.loggerService.debug(`Supplier Request: `, supplierRequest);
                return (0, third_party_api_utils_1.fetchDataFromUrl)({
                    url: `${supplierConfigDocs?.BASE_URL}api/hotel/search`,
                    method: "POST",
                    data: supplierRequest,
                    timeout: Number(supplierConfigDocs?.SEARCH_TIMEOUT) * 1000,
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": token,
                        "orgId": supplierCredentialsDocs?.ORG_ID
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
                    const staticData = await this.tmkRetrievalService.getHotelsByHotelCodes(supplierCode, hotelCodes);
                    const staticEnd = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data finished in ${staticEnd - staticStart}ms`);
                    return staticData;
                })()
            ]);
            const endTime = Date.now();
            this.loggerService.debug(`Both parallel async task completed in ${endTime - startTime}ms`);
            if (enabledLog)
                this.loggerService.log(`Supplier Response: `, supplierResults);
            supplierResults.forEach((result, index) => {
                if (result.status === "rejected") {
                    this.loggerService.warn(`Batch ${index + 1} failed: ${result.reason?.message}`);
                }
            });
            const supplierResponses = supplierResults.filter((r) => r.status === "fulfilled").map(r => r.value);
            if (!supplierResponses.length) {
                this.loggerService.warn("Error occurred in getting supplier response.");
                return null;
            }
            const hotelList = supplierResponses.flatMap((res, index) => {
                if (!res?.hasResult || !res?.hotels?.length) {
                    this.loggerService.warn(`No hotel data found from batch ${index + 1}`);
                    return [];
                }
                return res.hotels.map(hotel => ({ ...hotel, session_Id: res.session_Id }));
            });
            if (!hotelList.length) {
                this.loggerService.warn("No hotels found in supplier response.");
                return null;
            }
            this.loggerService.log(`Supplier Response Got Successfully For all the batches.`);
            this.loggerService.log(`Total Supplier Hotel Response: ${hotelList?.length}`);
            this.loggerService.log(`Building Common Response..`);
            const response = (0, hotel_search_response_maper_1.mapToCommonResponseForSearch)(hotelList, supplierConfig, hotelStaticData, countryCode, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`There are no any hotels are available for this search request.`);
                return null;
            }
            this.loggerService.log(`HOTEL-API Totals Hotel in Search Response: ${response?.length}`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in hotelSearch: ${error.message || error}`);
            return null;
        }
    }
    async hotelReview(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting Hotel Review Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const countryCode = searchCriteria?.Supplier?.CountryCode;
            const hotelCode = await searchCriteria?.Supplier?.HotelCodes[0];
            if (!hotelCode) {
                this.loggerService.warn("Hotel Code is not found in this Review Request.");
                return null;
            }
            this.loggerService.log(`Checking the Hotel Review for this hotel code : ${hotelCode}`);
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.ORG_ID) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.REVIEW_TIMEOUT || !supplierConfigDocs?.LANG_CODE || supplierConfigDocs?.INCLUDE_STATIC_DATA == null) {
                this.loggerService.warn(`Configurations for Hotel Review doesnt exists for this supplier.`);
                return null;
            }
            const token = await this.tokenService.fetchToken(supplierCode, clientCode);
            if (!token) {
                this.loggerService.warn(`Something Error occured while token generation.`);
                return null;
            }
            this.loggerService.log(`Building Supplier Request to Review Hotel.`);
            const supplierRequestBody = (0, build_supplier_request_utils_1.buildSupplierReviewRequest)(searchCriteria, hotelCode, supplierConfigDocs);
            this.loggerService.log(`Fetching data from the supplier.`);
            const supplierResponse = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                url: `${supplierConfigDocs?.BASE_URL}api/hotel/availability`,
                method: "POST",
                data: supplierRequestBody,
                timeout: Number(supplierConfigDocs?.REVIEW_TIMEOUT) * 1000,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token,
                    "orgId": supplierCredentialsDocs?.ORG_ID
                },
            });
            if (!supplierResponse || !supplierResponse?.hasResult || !supplierResponse?.hotelAvailability?.length) {
                this.loggerService.warn(`Supplier Response not Found for this request`);
                return null;
            }
            const { hotelAvailability, session_Id } = supplierResponse;
            const hotelList = hotelAvailability.map(hotel => ({ ...hotel, session_Id: session_Id, }));
            this.loggerService.log(`Building Common Response..`);
            const response = (0, hotel_review_response_mapper_1.mapToCommonResponseForReview)(hotelList, supplierConfig, countryCode, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`Hotel Review for this hotel is not found.`);
                return null;
            }
            this.loggerService.log(`Hotel Review Operation is performed successfully.`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in Hotel Review: ${error.message || error}`);
            return null;
        }
    }
    async hotelPreBooking(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting Hotel Pre-Booking Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const countryCode = searchCriteria?.Supplier?.CountryCode;
            const hotelCode = await searchCriteria?.Supplier?.HotelCodes[0];
            if (!hotelCode) {
                this.loggerService.warn("Hotel Code is not found in this Pre-Book Request.");
                return null;
            }
            this.loggerService.log(`Checking the Hotel Pre-Book Details for this hotel code : ${hotelCode}`);
            const token = await this.tokenService.fetchToken(supplierCode, clientCode);
            if (!token) {
                this.loggerService.warn(`Something Error occured while token generation.`);
                return null;
            }
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.ORG_ID) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.PREBOOK_TIMEOUT) {
                this.loggerService.warn(`Configurations doesnt exists for this supplier.`);
                return null;
            }
            this.loggerService.log(`Building Supplier Request for Pre-Book..`);
            const supplierRequest = (0, build_supplier_request_utils_1.buildSupplierPreBookRequest)(searchCriteria, hotelCode);
            const startTime = Date.now();
            this.loggerService.debug(`Starting parallel fetch: Supplier Response + Hotel Static Data`);
            const [supplierResponse, hotelStaticData] = await Promise.all([
                (async () => {
                    const supplierStart = Date.now();
                    this.loggerService.debug(`Fetching Supplier Response for Pre-Book.`);
                    const supplierResponse = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                        url: `${supplierConfigDocs?.BASE_URL}api/hotel/recheck`,
                        method: "POST",
                        data: supplierRequest,
                        timeout: Number(supplierConfigDocs?.PREBOOK_TIMEOUT) * 1000,
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": token,
                            "orgId": supplierCredentialsDocs?.ORG_ID
                        }
                    });
                    const supplierEnd = Date.now();
                    this.loggerService.debug(`Fetching Supplier Response for Pre-Book finished in ${supplierEnd - supplierStart} ms`);
                    return supplierResponse;
                })(),
                (async () => {
                    const staticStart = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data started`);
                    const staticData = await this.tmkRetrievalService.getHotelDetail(supplierCode, hotelCode);
                    const staticEnd = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data finished in ${staticEnd - staticStart} ms`);
                    return staticData;
                })()
            ]);
            const endTime = Date.now();
            this.loggerService.debug(`Both parallel async tasks completed in ${endTime - startTime} ms`);
            if (!hotelStaticData) {
                this.loggerService.warn(`Hotel Static Data not found for this Hotel Code ${hotelCode}`);
                return null;
            }
            if (!supplierResponse || !supplierResponse?.isAvailablityCheckOk) {
                this.loggerService.warn(`Error Occured in getting Supplier Response for this Pre-Book Request.`);
                return null;
            }
            this.loggerService.log(`Supplier Response got successfully for this Pre-Book Request.`);
            if (supplierResponse?.isPriceChange)
                this.loggerService.log(`Supplier price is changed for this Pre-Book Request.`);
            else
                this.loggerService.log(`Supplier price is same for this Pre-Book Request.`);
            this.loggerService.log(`Building Common Request for this Pre-Book Request.`);
            const response = (0, hotel_prebook_response_maper_1.mapToCommonResponseForPreBook)(supplierResponse, supplierConfig, hotelStaticData, countryCode, this.loggerService);
            this.loggerService.log(`Pre-Book response Got successfully.`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in Hotel Pre-Booking process: ${error.message || error}`);
            return null;
        }
    }
    async hotelBooking(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting Hotel Booking Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const countryCode = searchCriteria?.Supplier?.CountryCode;
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.ORG_ID || !supplierCredentialsDocs?.PAYMENT_MODE) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.BOOKING_TIMEOUT) {
                this.loggerService.warn(`Configurations for Hotel doesnt exists for this supplier.`);
                return null;
            }
            const token = await this.tokenService.fetchToken(supplierCode, clientCode);
            if (!token) {
                this.loggerService.warn(`Something Error occured while token generation.`);
                return null;
            }
            this.loggerService.log(`Building Supplier Request to Book Hotel.`);
            const supplierRequestBody = (0, build_supplier_request_utils_1.buildSupplierBookingRequest)(searchCriteria, supplierCredentialsDocs?.PAYMENT_MODE);
            this.loggerService.log(`Fetching data from the supplier.`);
            const supplierResponse = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                url: `${supplierConfigDocs?.BASE_URL}api/hotel/booking`,
                method: "POST",
                data: supplierRequestBody,
                timeout: Number(supplierConfigDocs?.BOOKING_TIMEOUT) * 1000,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token,
                    "orgId": supplierCredentialsDocs?.ORG_ID
                },
            });
            if (!supplierResponse || !supplierResponse?.isValid || supplierResponse?.errObj?.length) {
                this.loggerService.warn(`Supplier Response not Found for this request`);
                return null;
            }
            this.loggerService.log(`Building Common Response..`);
            const response = (0, hotel_booking_respone_maper_1.mapToCommonResponseForBooking)(supplierResponse, supplierConfig, searchCriteria, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`Hotel Booking Response for this hotel is not found.`);
                return null;
            }
            this.loggerService.log(`Hotel Booking Operation is performed successfully.`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in Hotel Booking Process: ${error.message || error}`);
            return null;
        }
    }
    async hotelBookingDetails(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting Hotel Booking Details Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const bookingRefNumber = searchCriteria?.Supplier?.bookingInfo?.bookingReferenceNumber;
            if (!bookingRefNumber) {
                this.loggerService.warn(`Booking Reference Number does not provided to get the Booking Details`);
                return null;
            }
            const hotelCode = await searchCriteria?.Supplier?.HotelCodes[0];
            if (!hotelCode) {
                this.loggerService.warn("Hotel Code is not found in this Pre-Book Request.");
                return null;
            }
            const token = await this.tokenService.fetchToken(supplierCode, clientCode);
            if (!token) {
                this.loggerService.warn(`Something Error occured while token generation.`);
                return null;
            }
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.ORG_ID) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.BOOKING_DETAIL_TIMEOUT) {
                this.loggerService.warn(`Configurations doesnt exists for this supplier.`);
                return null;
            }
            const startTime = Date.now();
            this.loggerService.debug(`Starting parallel fetch: Supplier Response + Hotel Static Data`);
            const [supplierResponse, hotelStaticData] = await Promise.all([
                (async () => {
                    const supplierStart = Date.now();
                    this.loggerService.debug(`Fetching Supplier Response to get Booking Details.`);
                    const supplierResponse = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                        url: `${supplierConfigDocs?.BASE_URL}api/hotel/GetBookingDetails/${bookingRefNumber}`,
                        method: "GET",
                        data: {},
                        timeout: Number(supplierConfigDocs?.BOOKING_DETAIL_TIMEOUT) * 1000,
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": token,
                            "orgId": supplierCredentialsDocs?.ORG_ID
                        }
                    });
                    const supplierEnd = Date.now();
                    this.loggerService.debug(`Fetching Supplier Response for Booking Detail finished in ${supplierEnd - supplierStart} ms`);
                    return supplierResponse;
                })(),
                (async () => {
                    const staticStart = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data started`);
                    const staticData = await this.tmkRetrievalService.getHotelDetail(supplierCode, hotelCode);
                    const staticEnd = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data finished in ${staticEnd - staticStart} ms`);
                    return staticData;
                })()
            ]);
            const endTime = Date.now();
            this.loggerService.debug(`Both parallel async tasks completed in ${endTime - startTime} ms`);
            if (!hotelStaticData) {
                this.loggerService.warn(`Hotel Static Data not found for this Hotel Code ${hotelCode}`);
                return null;
            }
            if (!supplierResponse) {
                this.loggerService.warn(`Supplier Response not Found for this request`);
                return null;
            }
            this.loggerService.log(`Building Common Response..`);
            const response = (0, hotel_booking_detail_response_maper_1.mapToCommonResponseForBookingDetail)(supplierResponse, supplierConfig, hotelStaticData, searchCriteria, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`Hotel Booking Detail Response for this hotel is not found.`);
                return null;
            }
            this.loggerService.log(`Hotel Booking Detail Operation is performed successfully.`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in get hotel booking detail process: ${error.message || error}`);
            return null;
        }
    }
    async hotelCancellationCharge(searchCriteria, supplierCode, clientCode) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async hotelCancellation(searchCriteria, supplierCode, clientCode) {
        this.loggerService.log("Starting Hotel Cancellation Process...");
        try {
            const supplierConfig = searchCriteria?.Supplier?.Credentials;
            const countryCode = searchCriteria?.Supplier?.CountryCode;
            const hotelCode = await searchCriteria?.Supplier?.HotelCodes[0];
            if (!hotelCode) {
                this.loggerService.warn("Hotel Code is not found in this Pre-Book Request.");
                return null;
            }
            const token = await this.tokenService.fetchToken(supplierCode, clientCode);
            if (!token) {
                this.loggerService.warn(`Something Error occured while token generation.`);
                return null;
            }
            const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
            if (!supplierCredentialsDocs || !supplierCredentialsDocs?.ORG_ID) {
                this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
                return null;
            }
            const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
            if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.CANCEL_TIMEOUT) {
                this.loggerService.warn(`Configurations doesnt exists for this supplier.`);
                return null;
            }
            this.loggerService.log(`Building Supplier Request for Hotel Cancellation...`);
            const supplierRequest = (0, build_supplier_request_utils_1.buildSupplierCancellationRequest)(searchCriteria);
            const startTime = Date.now();
            this.loggerService.debug(`Starting parallel fetch: Supplier Response + Hotel Static Data`);
            const [supplierResponse, hotelStaticData] = await Promise.all([
                (async () => {
                    const supplierStart = Date.now();
                    this.loggerService.log(`Fetching Supplier Response for Hotel Cancellation...`);
                    const supplierResponse = await (0, third_party_api_utils_1.fetchDataFromUrl)({
                        url: `${supplierConfigDocs?.BASE_URL}api/hotel/cancel`,
                        method: "POST",
                        data: supplierRequest,
                        timeout: Number(supplierConfigDocs?.CANCEL_TIMEOUT) * 1000,
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": token,
                            "orgId": supplierCredentialsDocs?.ORG_ID
                        }
                    });
                    const supplierEnd = Date.now();
                    this.loggerService.debug(`Supplier Response for Cancel Hotel Booking finished in ${supplierEnd - supplierStart} ms`);
                    return supplierResponse;
                })(),
                (async () => {
                    const staticStart = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data started`);
                    const staticData = await this.tmkRetrievalService.getHotelDetail(supplierCode, hotelCode);
                    const staticEnd = Date.now();
                    this.loggerService.debug(`Fetching Hotel static data finished in ${staticEnd - staticStart} ms`);
                    return staticData;
                })()
            ]);
            const endTime = Date.now();
            this.loggerService.debug(`Both parallel async tasks completed in ${endTime - startTime} ms`);
            if (!hotelStaticData) {
                this.loggerService.warn(`Hotel Static Data not found for this Hotel Code ${hotelCode}`);
                return null;
            }
            if (!supplierResponse || !supplierResponse?.cancel_status) {
                this.loggerService.warn(`Supplier Response not Found for this request`);
                return null;
            }
            this.loggerService.log(`Supplier Response for this Hotel cancellation request got successfully.`);
            this.loggerService.log(`Building Common Response..`);
            const response = (0, hotel_cancellation_response_maper_1.mapToCommonResponseForCancelBooking)(supplierResponse, supplierConfig, hotelStaticData, countryCode, this.loggerService);
            if (!response || !response?.length) {
                this.loggerService.warn(`Cancel Hotel Booking Response for available this request.`);
                return null;
            }
            this.loggerService.log(`Cancel Hotel Booking Operation is performed successfully.`);
            return response;
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            this.loggerService.error(`Error occurred in hotelCancellation: ${error.message || error}`);
            return null;
        }
    }
};
exports.TmkBookingFlowService = TmkBookingFlowService;
exports.TmkBookingFlowService = TmkBookingFlowService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        search_request_parse_utils_1.SearchRequestParseUtils,
        retrieval_services_1.TmkRetrievalService,
        token_service_1.TokenService])
], TmkBookingFlowService);
//# sourceMappingURL=booking-flow.service.js.map