import { LoggerService } from '../../../../shared/logger/logger.service';
import { DownloadResponseDto } from '../../dto/download-response.dto';
import { ISupplierDownloadService } from '../../interface/supplier-download-service.interface';
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { SupplierPrefixService } from './supplier-prefix.service';
export declare class TgDownloadService implements ISupplierDownloadService {
    private readonly databaseService;
    private readonly loggerService;
    private readonly supplierPrefixService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, supplierPrefixService: SupplierPrefixService);
    downloadCountry(supplierCode: string, signal: AbortSignal, clientCode: string, accessCode: string): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string, signal: AbortSignal, clientCode: string, accessCode: string): Promise<DownloadResponseDto | null>;
    downloadHotel(supplierCode: string, signal: AbortSignal, clientCode: string, accessCode: string): Promise<DownloadResponseDto | null>;
    private processDownloadHotel;
    private processHotelDetailsForCountry;
}
