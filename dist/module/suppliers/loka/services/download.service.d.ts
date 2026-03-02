import { ISupplierDownloadService } from './../../interface/supplier-download-service.interface';
import { LoggerService } from '../../../../shared/logger/logger.service';
import { DownloadResponseDto } from '../../dto/download-response.dto';
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { TokenService } from './token.service';
export declare class LokaDownloadService implements ISupplierDownloadService {
    private readonly databaseService;
    private readonly loggerService;
    private readonly tokenService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, tokenService: TokenService);
    downloadHotel(supplierCode: string, signal: AbortSignal): Promise<DownloadResponseDto | null>;
    downloadCountry(supplierCode: string): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string): Promise<DownloadResponseDto | null>;
}
