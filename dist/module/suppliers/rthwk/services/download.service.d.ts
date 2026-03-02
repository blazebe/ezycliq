import { ConfigService } from 'src/config/config.service';
import { IDatabaseService } from '../../../../shared/database/interface/database.interface';
import { LoggerService } from '../../../../shared/logger/logger.service';
import { DownloadResponseDto } from '../../dto/download-response.dto';
import { ISupplierDownloadService } from '../../interface/supplier-download-service.interface';
export declare class RthwkDownloadService implements ISupplierDownloadService {
    private readonly databaseService;
    private readonly loggerService;
    private readonly configService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, configService: ConfigService);
    downloadCountry(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
    downloadHotel(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
}
