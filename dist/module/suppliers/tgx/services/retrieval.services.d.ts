import { IDatabaseService } from "../../../../shared/database/interface/database.interface";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { ISupplierRetrievalService } from "../../interface/supplier-retrieval-service.interface";
import { HotelDto } from "../../dto/hotel.dto";
import { SupplierPrefixService } from './supplier-prefix.service';
import { CityInfoDto } from '../../dto/city-info-response.dto';
export declare class TgRetrievalService implements ISupplierRetrievalService {
    private readonly databaseService;
    private readonly loggerService;
    private readonly supplierPrefixService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, supplierPrefixService: SupplierPrefixService);
    getHotels(supplierCode: string, cityCodes: string[], accessCode: string, clientCode: string): Promise<HotelDto[] | null>;
    getHotelDetail(supplierCode: string, hotelCode: string, accessCode: string, clientCode: string): Promise<HotelDto | null>;
    getHotelsCode(supplierCode: string, cityCodes: string[], accessCode: string, clientCode: string): Promise<string[] | null>;
    getHotelsByHotelCodes(supplierCode: string, hotelCodesArray: string[], accessCode: string, clientCode: string): Promise<HotelDto[] | null>;
    getCityCode(supplierCode: string, cityName: string): Promise<number>;
    getNationality(supplierCode: string, countryCode: string): Promise<number>;
    getCityInfo(supplierCode: string, countryCode: string): Promise<CityInfoDto[]>;
    private resolveZonesToCities;
}
