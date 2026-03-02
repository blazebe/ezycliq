import { ISupplierConfig } from "./../../../hotel/interface/hotel-search.interface";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "src/shared/logger/logger.service";
export declare const mapToCommonResponseForBooking: (supplierResponse: any, supplierConfig: ISupplierConfig, searchCriteria: any, loggerService: LoggerService) => HotelResponseSchema[] | null;
