import { HotelDto } from './../dto/hotel.dto';
import { CityInfoDto } from './../dto/city-info-response.dto';
export interface ISupplierRetrievalService {
    getHotels(supplierCode: string, cityCodes: string[], accessCode?: string, clientCode?: string): Promise<HotelDto[] | null>;
    getHotelsByHotelCodes(supplierCode: string, hotelCodesArray: string[] | number[], accessCode?: string, clientCode?: string): Promise<HotelDto[] | null>;
    getNationality(supplierCode: string, countryCode: string): Promise<number | null>;
    getHotelDetail(supplierCode: string, hotelCode: string, accessCode?: string, clientCode?: string): Promise<HotelDto | null>;
    getCityCode(supplierCode: string, cityName: string): Promise<number | null>;
    getHotelsCode(supplierCode: string, cityCodes: string[], accessCode?: string, clientCode?: string): Promise<string[] | null>;
    getCityInfo(supplierCode: string, countryCode: string): Promise<CityInfoDto[] | null>;
}
