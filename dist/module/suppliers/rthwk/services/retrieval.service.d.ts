import { IDatabaseService } from "../../../../shared/database/interface/database.interface";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { ISupplierRetrievalService } from "../../interface/supplier-retrieval-service.interface";
import { HotelDto } from "./../../dto/hotel.dto";
import { ConfigService } from '../../../../config/config.service';
import { CityInfoDto } from './../../dto/city-info-response.dto';
export declare class RthwkRetrievalService implements ISupplierRetrievalService {
    private readonly databaseService;
    private readonly loggerService;
    private readonly configService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, configService: ConfigService);
    getHotels(supplierCode: string, cityCodes: string[]): Promise<HotelDto[] | null>;
    getHotelDetail(supplierCode: string, hotelCode: string): Promise<HotelDto | null>;
    getHotelsCode(supplierCode: string, cityCodes: string[]): Promise<string[] | null>;
    getCityInfo(supplierCode: string, countryCode: string): Promise<CityInfoDto[] | null>;
    getHotelsByHotelCodes(supplierCode: string, hotelCodesArray: string[]): Promise<HotelDto[] | null>;
    getNationality(supplierCode: string, cityName: string): Promise<number>;
    getCityCode(supplierCode: string, cityName: string): Promise<number>;
}
