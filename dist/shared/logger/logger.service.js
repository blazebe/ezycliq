"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerService = void 0;
const common_1 = require("@nestjs/common");
const winston_1 = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const fs = require("fs");
const path = require("path");
const config_1 = require("@nestjs/config");
const session_service_1 = require("../session/session.service");
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
dayjs.extend(utc);
const { combine, timestamp, printf, errors, colorize } = winston_1.format;
const logFormat = printf(({ level, message, timestamp, stack, sessionId, file, metadata }) => {
    const sessionPrefix = sessionId ? ` ${sessionId} ` : '';
    const fileInfo = file ? `${file} ` : '';
    let payload = '';
    if (metadata != null) {
        if (typeof metadata === 'object' && !Array.isArray(metadata)) {
            payload = Object.keys(metadata).length > 0 ? `: ${JSON.stringify(metadata)}` : '';
        }
        else {
            payload = `${metadata}`;
        }
    }
    return JSON.stringify({
        timestamp,
        level,
        module: fileInfo,
        sessionId: sessionPrefix,
        stack,
        message,
        metadata,
    });
});
const consoleLogFormat = printf(({ level, message, timestamp, stack, sessionId, file, metadata }) => {
    const sessionPrefix = sessionId ? `${sessionId}` : '';
    const fileInfo = file ? `${file}` : '';
    let payload = '';
    if (metadata != null) {
        if (typeof metadata === 'object' && !Array.isArray(metadata)) {
            payload = Object.keys(metadata).length > 0 ? `: ${JSON.stringify(metadata)}` : '';
        }
        else {
            payload = `${metadata}`;
        }
    }
    return `${timestamp} ${level} ${fileInfo} ${sessionPrefix} ${stack || message} ${payload}`;
});
let LoggerService = class LoggerService {
    configService;
    sessionService;
    logger;
    constructor(configService, sessionService) {
        this.configService = configService;
        this.sessionService = sessionService;
    }
    async onModuleInit() {
        const logPath = await this.resolveLogPath();
        console.log(logPath, 'logPath');
        if (!fs.existsSync(logPath)) {
            fs.mkdirSync(logPath, { recursive: true });
        }
        this.logger = (0, winston_1.createLogger)({
            level: 'debug',
            format: combine(timestamp({ format: () => dayjs.utc().format('YYYY-MM-DD HH:mm:ss') }), errors({ stack: true }), logFormat),
            transports: [
                new winston_1.transports.Console({
                    format: combine(colorize(), timestamp({ format: () => dayjs.utc().format('YYYY-MM-DD HH:mm:ss') }), errors({ stack: true }), consoleLogFormat),
                }),
                new DailyRotateFile({
                    filename: path.join(logPath, 'apirest_%DATE%.log'),
                    datePattern: 'YYYY-MM-DD',
                    zippedArchive: true,
                    maxSize: '5m',
                    maxFiles: '14d',
                    format: combine(timestamp({ format: () => dayjs.utc().format('YYYY-MM-DD HH:mm:ss') }), errors({ stack: true }), logFormat),
                }),
            ],
        });
    }
    async resolveLogPath() {
        const logPath = this.configService.get('BLAZE_LOG_PATH');
        if (!logPath) {
            console.error('[Logger] BLAZE_LOG_PATH is missing');
            process.exit(1);
        }
        try {
            if (fs.existsSync(logPath) && !fs.lstatSync(logPath).isDirectory()) {
                console.error(`[Logger] BLAZE_LOG_PATH is not a directory: ${logPath}`);
                process.exit(1);
            }
            if (!fs.existsSync(logPath)) {
                fs.mkdirSync(logPath, { recursive: true });
            }
            return path.join(logPath, 'hotelapi', 'TPNEW');
        }
        catch (err) {
            console.error('[Logger] Error while resolving log path:', err);
            process.exit(1);
        }
    }
    log(message, meta) {
        const sessionId = this.sessionService.getCurrentSession();
        const file = this.getCallerInfo();
        this.logger?.info(message, { sessionId, file, metadata: meta });
    }
    error(message, trace, meta) {
        const sessionId = this.sessionService.getCurrentSession();
        const file = this.getCallerInfo();
        this.logger?.error(message, trace ? { stack: trace, sessionId, file, metadata: meta } : { sessionId, file, metadata: meta });
    }
    warn(message, meta) {
        const sessionId = this.sessionService.getCurrentSession();
        const file = this.getCallerInfo();
        this.logger?.warn(message, { sessionId, file, metadata: meta });
    }
    debug(message, meta) {
        const sessionId = this.sessionService.getCurrentSession();
        const file = this.getCallerInfo();
        this.logger?.debug(message, { sessionId, file, metadata: meta });
    }
    getCallerInfo() {
        const err = new Error();
        const stack = err.stack?.split('\n') || [];
        const callerLine = stack.find((line) => !line.includes('LoggerService') && !line.includes('internal/') && !line.includes('node:internal') && line.includes('at '));
        if (!callerLine)
            return 'unknown:0';
        let match = callerLine.match(/\((.*):(\d+):(\d+)\)/);
        if (!match) {
            match = callerLine.match(/at (.*):(\d+):(\d+)/);
        }
        if (!match)
            return 'unknown:0';
        const filePath = match[1];
        const line = match[2];
        return `${filePath}:${line}`;
    }
};
exports.LoggerService = LoggerService;
exports.LoggerService = LoggerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        session_service_1.SessionService])
], LoggerService);
//# sourceMappingURL=logger.service.js.map