import { HotelDto } from "./../../dto/hotel.dto";
import { ISupplierConfig } from "./../../../hotel/interface/hotel-search.interface";
import { HotelResponseSchema } from "./../../../hotel/dto/hotel-response.dto";
import { LoggerService } from "src/shared/logger/logger.service";
export declare const mapToCommonResponse: (hotelList: any, supplierConfig: ISupplierConfig, hotelStaticData: HotelDto[] | null, searchCriteria: any, loggerService: LoggerService) => HotelResponseSchema[] | null;
