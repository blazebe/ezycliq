import { LoggerService } from '../../logger/logger.service';
import { ConfigService as NestConfigService } from '@nestjs/config';
export declare class MongoConfig {
    private readonly configService;
    private readonly loggerService;
    constructor(configService: NestConfigService, loggerService: LoggerService);
    get mongoUri(): string;
}
