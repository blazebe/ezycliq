import { TokenService } from "./token.service";
import { IHotelBookingFlow } from "./../../../hotel/interface/hotel-booking-flow.interface";
import { SearchCriteriaDto } from "./../../../hotel/dto/hotel-request.dto";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { SearchRequestParseUtils } from "./../../../hotel/utils/search-request-parse.utils";
import { LokaRetrievalService } from './retrieval.service';
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
export declare class LokaBookingFlowService implements IHotelBookingFlow {
    private readonly databaseService;
    private readonly loggerService;
    private readonly searchRequestParseUtils;
    private readonly tokenService;
    private readonly lokaRetrievalService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, searchRequestParseUtils: SearchRequestParseUtils, tokenService: TokenService, lokaRetrievalService: LokaRetrievalService);
    hotelSearch(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelReview(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelPreBooking(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelBooking(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellation(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelBookingDetails(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellationCharge(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
}
