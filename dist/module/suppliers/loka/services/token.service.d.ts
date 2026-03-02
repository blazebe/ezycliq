import { ConfigService } from 'src/config/config.service';
import { IDatabaseService } from 'src/shared/database/interface/database.interface';
import { LoggerService } from 'src/shared/logger/logger.service';
export declare class TokenService {
    private readonly databaseService;
    private readonly loggerService;
    private readonly configService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService, configService: ConfigService);
    fetchToken(supplierCode: string, clientCode?: string): Promise<any>;
}
