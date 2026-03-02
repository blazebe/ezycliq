import { CanActivate, ExecutionContext } from '@nestjs/common';
import { LoggerService } from '../../shared/logger/logger.service';
import { IDatabaseService } from './../../shared/database/interface/database.interface';
export declare class SupplierCodeGuard implements CanActivate {
    private readonly databaseService;
    private readonly loggerService;
    constructor(databaseService: IDatabaseService, loggerService: LoggerService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
