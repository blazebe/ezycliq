import { IDatabaseService } from "../../../../shared/database/interface/database.interface";
import { LoggerService } from "../../../../shared/logger/logger.service";
import { DownloadResponseDto } from "../../dto/download-response.dto";
import { ISupplierDownloadService } from "../../interface/supplier-download-service.interface";
export declare class MgbDownloadService implements ISupplierDownloadService {
    private readonly databaseService;
    private readonly loggerService;
    private headers;
    private readonly supplierLimiter;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService);
    downloadCountry(supplierCode: string, signal: AbortSignal, clientCode: string): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string, signal: AbortSignal, clientCode?: string): Promise<DownloadResponseDto | null>;
    downloadHotel(supplierCode: string, signal: AbortSignal, clientCode?: string): Promise<DownloadResponseDto | null>;
    private processDownloadHotel;
    private processHotelDetailsForCity;
}
