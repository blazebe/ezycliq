import { HotelRequestDto } from "./../dto/hotel-request.dto";
import { LoggerService } from "./../../../shared/logger/logger.service";
export declare class BookingRequestParseUtils {
    readonly loggerService: LoggerService;
    constructor(loggerService: LoggerService);
    extractBookingCriteria(commonRequest: HotelRequestDto, supplierCode?: string): import("./../dto/hotel-request.dto").SearchCriteriaDto;
    private validateRequiredBookingFields;
    private validateSupplierSpecificFields;
}
