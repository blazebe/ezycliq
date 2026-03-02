import { IDatabaseService } from '../../../../shared/database/interface/database.interface';
import { LoggerService } from '../../../../shared/logger/logger.service';
import { DownloadResponseDto } from '../../dto/download-response.dto';
import { ISupplierDownloadService } from '../../interface/supplier-download-service.interface';
export declare class RfoxDownloadService implements ISupplierDownloadService {
    private readonly databaseService;
    private readonly loggerService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService);
    private isValidHotelCode;
    private isNullHotelDetails;
    downloadCountry(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
    downloadHotel(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
    private processDownloadHotel;
    private processHotelDetailsForCountry;
}
