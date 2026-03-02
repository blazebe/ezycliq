import { IDatabaseService } from "../../../../shared/database/interface/database.interface";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { ISupplierRetrievalService } from "../../interface/supplier-retrieval-service.interface";
import { HotelDto } from "./../../dto/hotel.dto";
import { CityInfoDto } from "./../../dto/city-info-response.dto";
export declare class MgbRetrievalService implements ISupplierRetrievalService {
    private readonly databaseService;
    private readonly loggerService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService);
    getHotels(supplierCode: string, cityCodes: string[]): Promise<HotelDto[] | null>;
    getHotelDetail(supplierCode: string, hotelCode: string): Promise<HotelDto | null>;
    getHotelsCode(supplierCode: string, cityCodes: string[]): Promise<string[] | null>;
    getHotelsByHotelCodes(supplierCode: string, hotelCodesArray: (string | number)[]): Promise<HotelDto[] | null>;
    getCityCode(supplierCode: string, cityName: string): Promise<number>;
    getNationality(supplierCode: string, countryCode: string): Promise<number | null>;
    getCityInfo(supplierCode: string, countryCode: string): Promise<CityInfoDto[] | null>;
}
