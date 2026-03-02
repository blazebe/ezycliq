import { IHotelBookingFlow } from "./../../../hotel/interface/hotel-booking-flow.interface";
import { SearchCriteriaDto } from "./../../../hotel/dto/hotel-request.dto";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { SearchRequestParseUtils } from "./../../../hotel/utils/search-request-parse.utils";
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { TmkRetrievalService } from './retrieval.services';
import { TokenService } from './token.service';
export declare class TmkBookingFlowService implements IHotelBookingFlow {
    private readonly databaseService;
    private readonly loggerService;
    private readonly searchRequestParseUtils;
    private readonly tmkRetrievalService;
    private readonly tokenService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, searchRequestParseUtils: SearchRequestParseUtils, tmkRetrievalService: TmkRetrievalService, tokenService: TokenService);
    hotelSearch(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelReview(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelPreBooking(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelBooking(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelBookingDetails(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null | any>;
    hotelCancellationCharge(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null | any>;
    hotelCancellation(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null | any>;
}
