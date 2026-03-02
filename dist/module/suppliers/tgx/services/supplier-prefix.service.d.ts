import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { LoggerService } from 'src/shared/logger/logger.service';
export declare class SupplierPrefixService {
    private readonly loggerService;
    private readonly databaseService;
    private configDocs;
    constructor(loggerService: LoggerService, databaseService: IDatabaseService);
    generateSupplierNamePrefix(accessCode: string, supplierCode: string, clientCode: string): Promise<SupplierName | null>;
}
export declare enum SupplierName {
    OTTILA = "OTTILA",
    RESTEL = "RESTEL",
    RATESPRO = "RATESPRO",
    HOTELBEDS = "HOTELBEDS",
    MAGICROOMS = "MAGICROOMS",
    SUNHOTELS = "SUNHOTELS",
    YOUTRAVEL = "YOUTRAVEL",
    TRAVELLANDA = "TRAVELLANDA",
    BEDWITHEASE = "BEDWITHEASE",
    BOOKABED = "BOOKABED",
    STUBA = "STUBA",
    TBOHOLIDAY = "TBOHOLIDAY",
    DNATATRAVEL = "DNATATRAVEL",
    JUMBONLINE = "JUMBONLINE",
    HUMMINBIRD = "HUMMINBIRD"
}
export interface ISupplierAccessInfo {
    Context: string;
    ACCESS_CODE: number;
    IsActive: boolean;
}
export type AccessCodeInfoRecord = Record<SupplierName, ISupplierAccessInfo>;
