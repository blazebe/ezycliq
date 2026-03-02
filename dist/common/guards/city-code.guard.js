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
exports.CityCodesGuard = void 0;
const common_1 = require("@nestjs/common");
const logger_service_1 = require("../../shared/logger/logger.service");
let CityCodesGuard = class CityCodesGuard {
    loggerService;
    constructor(loggerService) {
        this.loggerService = loggerService;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const { cityCodes } = request.body;
        if (!cityCodes) {
            this.loggerService.warn('City codes is missing in request body');
            throw new common_1.BadRequestException('City Codes is required');
        }
        if (!Array.isArray(cityCodes)) {
            this.loggerService.warn('City Codes must be an array');
            throw new common_1.BadRequestException('City Codes must be an array');
        }
        const hasValidCityCodes = cityCodes.some((code) => typeof code === 'string' && code.trim() !== '');
        if (!hasValidCityCodes) {
            this.loggerService.warn('City Codes array cannot be empty or contain only blank values');
            throw new common_1.BadRequestException('City Codes array cannot be empty or contain only blank values');
        }
        return true;
    }
};
exports.CityCodesGuard = CityCodesGuard;
exports.CityCodesGuard = CityCodesGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logger_service_1.LoggerService])
], CityCodesGuard);
//# sourceMappingURL=city-code.guard.js.map