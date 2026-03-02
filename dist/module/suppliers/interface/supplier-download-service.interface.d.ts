import { DownloadResponseDto } from './../dto/download-response.dto';
export interface ISupplierDownloadService {
    downloadCountry(supplierCode: string, abortController: AbortSignal, clientCode?: string, accessCode?: string): Promise<DownloadResponseDto | null>;
    downloadCity(supplierCode: string, abortController: AbortSignal, clientCode?: string, accessCode?: string): Promise<DownloadResponseDto | null>;
    downloadHotel(supplierCode: string, abortController: AbortSignal, clientCode?: string, accessCode?: string): Promise<DownloadResponseDto | null>;
}
