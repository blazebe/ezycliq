import { ISupplierConfig } from "./../../../hotel/interface/hotel-search.interface";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "src/shared/logger/logger.service";
export declare const mapToCommonResponseForReview: (hotelList: any, supplierConfig: ISupplierConfig, countryCode: string, loggerService: LoggerService) => HotelResponseSchema[] | null;
export declare function getCancellationPolicy(roomRates: any[], bufferDays?: number): any[];
