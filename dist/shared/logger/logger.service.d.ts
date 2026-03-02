import { LoggerService as NestLoggerService, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SessionService } from '../session/session.service';
export declare class LoggerService implements NestLoggerService, OnModuleInit {
    private readonly configService;
    private readonly sessionService;
    private logger;
    constructor(configService: ConfigService, sessionService: SessionService);
    onModuleInit(): Promise<void>;
    private resolveLogPath;
    log(message: string, meta?: any): void;
    error(message: string, trace?: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    debug(message: string, meta?: any): void;
    private getCallerInfo;
}
