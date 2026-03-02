import { LokaRetrievalService } from "./../../suppliers/loka/services/retrieval.service";
import { HotelRequestDto } from "./../dto/hotel-request.dto";
import { GteRetrievalService } from "./../../suppliers/gte/services/retrieval.service";
import { LoggerService } from "./../../../shared/logger/logger.service";
import { TbohRetrievalService } from './../../suppliers/tboh/services/retrieval.services';
import { RthwkRetrievalService } from './../../suppliers/rthwk/services/retrieval.service';
import { TmkRetrievalService } from './../../suppliers/tmk/services/retrieval.services';
import { TgRetrievalService } from "src/module/suppliers/tgx/services/retrieval.services";
export declare class SearchRequestParseUtils {
    readonly loggerService: LoggerService;
    readonly gteRetrievalService: GteRetrievalService;
    readonly lokaRetrievalService: LokaRetrievalService;
    readonly tbohRetrievalService: TbohRetrievalService;
    readonly rthwkRetrievalService: RthwkRetrievalService;
    readonly tgRetrievalService: TgRetrievalService;
    readonly tmkRetrievalService: TmkRetrievalService;
    constructor(loggerService: LoggerService, gteRetrievalService: GteRetrievalService, lokaRetrievalService: LokaRetrievalService, tbohRetrievalService: TbohRetrievalService, rthwkRetrievalService: RthwkRetrievalService, tgRetrievalService: TgRetrievalService, tmkRetrievalService: TmkRetrievalService);
    private getSupplierService;
    extractSearchCriteria(commonRequest: HotelRequestDto): import("./../dto/hotel-request.dto").SearchCriteriaDto | null;
    getHotelCodes(supplierCode: string, searchCriteria: any, accessCode?: string, clientCode?: string): Promise<string[] | null>;
    private validateRequiredSearchFields;
}
