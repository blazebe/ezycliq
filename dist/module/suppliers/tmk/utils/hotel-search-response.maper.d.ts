import { HotelDto } from "./../../dto/hotel.dto";
import { ISupplierConfig } from "./../../../hotel/interface/hotel-search.interface";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "src/shared/logger/logger.service";
export declare const mapToCommonResponseForSearch: (hotelList: any, supplierConfig: ISupplierConfig, hotelStaticData: HotelDto[] | null, countryCode: string, loggerService: LoggerService) => HotelResponseSchema[] | null;
export declare function GetMealType(name: string): string;
export declare function GetMealCode(name: string): string;
export declare const formatPrice: (price: number) => string;
