import { LoggerService } from 'src/shared/logger/logger.service';
export declare class AppController {
    private readonly loggerService;
    constructor(loggerService: LoggerService);
    rootApi(): Promise<string>;
    checkApi(): Promise<string>;
}
