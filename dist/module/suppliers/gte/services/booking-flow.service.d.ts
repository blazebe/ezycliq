import { IHotelBookingFlow } from "./../../../hotel/interface/hotel-booking-flow.interface";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { SearchRequestParseUtils } from "./../../../hotel/utils/search-request-parse.utils";
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { GteRetrievalService } from './retrieval.service';
import { SearchCriteriaDto } from '../../../hotel/dto/hotel-request.dto';
export declare class GteBookingFlowService implements IHotelBookingFlow {
    private readonly loggerService;
    private readonly searchRequestParseUtils;
    private readonly gteRetrievalService;
    private readonly databaseService;
    constructor(loggerService: LoggerService, searchRequestParseUtils: SearchRequestParseUtils, gteRetrievalService: GteRetrievalService, databaseService: IDatabaseService);
    hotelSearch(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelReview(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelPreBooking(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelBooking(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellation(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelBookingDetails(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellationCharge(searchCriteria: SearchCriteriaDto, supplierCode: string): Promise<HotelResponseSchema[] | null>;
}
