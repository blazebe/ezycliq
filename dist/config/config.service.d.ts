import { LoggerService } from '../shared/logger/logger.service';
import { ConfigService as NestConfigService } from '@nestjs/config';
export declare class ConfigService {
    private readonly configService;
    private readonly loggerService;
    constructor(configService: NestConfigService, loggerService: LoggerService);
    private getRequired;
    get nodeEnv(): string;
    get getEncryptionAlgorithms(): string;
    get getEncryptionKey(): string;
}
