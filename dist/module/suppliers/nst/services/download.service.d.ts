import { LoggerService } from '../../../../shared/logger/logger.service';
import { DownloadResponseDto } from '../../dto/download-response.dto';
import { ISupplierDownloadService } from './../../interface/supplier-download-service.interface';
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
export declare class NstDownloadService implements ISupplierDownloadService {
    private readonly databaseService;
    private readonly loggerService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService);
    private isValidHotelCode;
    downloadCountry(supplierCode: string, signal: AbortSignal, clientCode: string): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string, signal: AbortSignal, clientCode: string): Promise<DownloadResponseDto | null>;
    downloadHotel(supplierCode: string, signal: AbortSignal, clientCode: string): Promise<DownloadResponseDto | null>;
    private processDownloadHotel;
    private processHotelDetailsForCountry;
}
