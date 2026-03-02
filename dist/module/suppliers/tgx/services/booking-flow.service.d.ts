import { IHotelBookingFlow } from "./../../../hotel/interface/hotel-booking-flow.interface";
import { SearchCriteriaDto } from "./../../../hotel/dto/hotel-request.dto";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { SearchRequestParseUtils } from "./../../../hotel/utils/search-request-parse.utils";
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { TgRetrievalService } from "./retrieval.services";
export declare class TgBookingFlowService implements IHotelBookingFlow {
    private readonly loggerService;
    private readonly searchRequestParseUtils;
    private readonly tgRetrievalService;
    private readonly databaseService;
    constructor(loggerService: LoggerService, searchRequestParseUtils: SearchRequestParseUtils, tgRetrievalService: TgRetrievalService, databaseService: IDatabaseService);
    hotelSearch(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelReview(searchCriteria: SearchCriteriaDto, supplierCode: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelPreBooking(searchCriteria: SearchCriteriaDto, supplierCode: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelBooking(searchCriteria: SearchCriteriaDto, supplierCode: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellation(searchCriteria: SearchCriteriaDto, supplierCode: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelBookingDetails(searchCriteria: SearchCriteriaDto, supplierCode: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellationCharge(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
}
