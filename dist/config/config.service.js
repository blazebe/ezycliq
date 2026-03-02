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
exports.ConfigService = void 0;
const logger_service_1 = require("../shared/logger/logger.service");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let ConfigService = class ConfigService {
    configService;
    loggerService;
    constructor(configService, loggerService) {
        this.configService = configService;
        this.loggerService = loggerService;
    }
    getRequired(key, variableName) {
        const value = this.configService.get(key);
        if (!value) {
            const message = `${variableName} is not defined in environment configuration.`;
            this.loggerService.error(message);
            throw new common_1.InternalServerErrorException(message);
        }
        return value;
    }
    get nodeEnv() {
        return this.getRequired(`NODE_ENV`, 'NODE ENV').toLowerCase();
    }
    get getEncryptionAlgorithms() {
        return this.getRequired(`BLAZE_ENCRYPTION_ALGORITHM`, 'BLAZE_ENCRYPTION_ALGORITHM');
    }
    get getEncryptionKey() {
        return this.getRequired(`BLAZE_ENCRYPTION_KEY`, 'ENCRYPTION KEY');
    }
};
exports.ConfigService = ConfigService;
exports.ConfigService = ConfigService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        logger_service_1.LoggerService])
], ConfigService);
//# sourceMappingURL=config.service.js.map