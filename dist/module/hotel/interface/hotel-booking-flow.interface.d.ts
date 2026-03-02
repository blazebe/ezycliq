import { SearchCriteriaDto } from './../dto/hotel-request.dto';
import { HotelResponseSchema } from './../dto/hotel-response.dto';
export interface IHotelBookingFlow {
    hotelSearch(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelReview(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelPreBooking(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelBooking(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellation(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelBookingDetails(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
    hotelCancellationCharge(searchCriteria: SearchCriteriaDto, supplierCode: string, clientCode?: string, accessCode?: string): Promise<HotelResponseSchema[] | null>;
}
