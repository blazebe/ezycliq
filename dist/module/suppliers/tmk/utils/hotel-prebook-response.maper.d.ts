import { ISupplierConfig } from "./../../../hotel/interface/hotel-search.interface";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "src/shared/logger/logger.service";
export declare const mapToCommonResponseForPreBook: (supplierResponse: any, supplierConfig: ISupplierConfig, hotelStaticData: any, countryCode: any, loggerService: LoggerService) => HotelResponseSchema[] | null;
