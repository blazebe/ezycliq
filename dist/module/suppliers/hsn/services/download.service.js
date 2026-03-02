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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HsnDownloadService = void 0;
const common_1 = require("@nestjs/common");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const abort_utils_1 = require("../../../../common/utils/abort-utils");
let HsnDownloadService = class HsnDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    isValidHotelCode(code) {
        return code !== null && code !== undefined;
    }
    delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    async downloadCountry(supplierCode, signal, clientCode) {
        const onAbort = () => this.loggerService.warn('Download country aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            return {
                success: true,
                message: 'Country data download process completed successfully',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('Aborted during fetch or saving countries data.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during country data download', error.stack);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async downloadCity(supplierCode, signal, clientCode) {
        let supplierCitiesApiResponse;
        const onAbort = () => this.loggerService.warn('Download city aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        const localController = (0, abort_utils_1.createLinkedAbortController)(signal);
        try {
            return {
                success: true,
                message: 'City data download process completed successfully',
            };
        }
        catch (error) {
            if (signal.aborted || error.name === 'AbortError') {
                this.loggerService.warn('City download aborted during exception');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during city data download', error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
    async downloadHotel(supplierCode, signal, clientCode) {
        const onAbort = () => this.loggerService.warn('Hotel download aborted by client.');
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            return null;
        }
        finally {
            signal.removeEventListener('abort', onAbort);
        }
    }
};
exports.HsnDownloadService = HsnDownloadService;
exports.HsnDownloadService = HsnDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], HsnDownloadService);
//# sourceMappingURL=download.service.js.map