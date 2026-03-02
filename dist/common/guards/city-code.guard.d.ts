import { CanActivate, ExecutionContext } from '@nestjs/common';
import { LoggerService } from '../../shared/logger/logger.service';
export declare class CityCodesGuard implements CanActivate {
    private readonly loggerService;
    constructor(loggerService: LoggerService);
    canActivate(context: ExecutionContext): boolean;
}
