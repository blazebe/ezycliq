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
exports.TokenService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const app_constants_1 = require("../../../../common/constants/app.constants");
const config_service_1 = require("../../../../config/config.service");
const logger_service_1 = require("../../../../shared/logger/logger.service");
let TokenService = class TokenService {
    databaseService;
    loggerService;
    configService;
    constructor(databaseService, loggerService, configService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.configService = configService;
    }
    async fetchToken(supplierCode, clientCode) {
        const currentUtcTime = new Date();
        const supplierCredentialsDocs = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
        if (!supplierCredentialsDocs || !supplierCredentialsDocs.USERNAME || !supplierCredentialsDocs.PASSWORD) {
            this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
            return null;
        }
        const supplierConfigDocs = await this.databaseService.getConfigDocs(supplierCode);
        if (!supplierConfigDocs || !supplierConfigDocs?.BASE_URL || !supplierConfigDocs?.AUTHENTICATION_TIMEOUT) {
            this.loggerService.warn(`Credentials doesnt exists for this supplier.`);
            return null;
        }
        const authTokenUrl = `${supplierConfigDocs?.BASE_URL}api/auth/authenticate`;
        const userId = supplierCredentialsDocs?.USERNAME;
        const password = supplierCredentialsDocs?.PASSWORD;
        try {
            this.loggerService.log(`Requesting new token for ${supplierCode}...`);
            const axiosConfig = {
                method: "POST",
                url: authTokenUrl,
                headers: { userId, password },
                validateStatus: () => true,
                timeout: (Number(supplierConfigDocs?.AUTHENTICATION_TIMEOUT)) * 1000
            };
            const response = await (0, axios_1.default)(axiosConfig);
            if (response.status !== 200) {
                this.loggerService.error(`Failed to fetch token for ${supplierCode}, status: ${response.status}`);
                throw new Error(`Token API returned status ${response.status}`);
            }
            const { token, tokenExpiry } = response.data;
            if (!token || !tokenExpiry) {
                throw new Error("Invalid token response format");
            }
            const expiresAt = new Date(Date.now() + tokenExpiry * 1000).toISOString();
            this.loggerService.log(`New token generated for ${supplierCode}.`);
            return token;
        }
        catch (error) {
            this.loggerService.error(`Error fetching token for supplierCode: ${supplierCode} - ${error.message}`, error.stack);
            throw new Error(`Token fetch failed for ${supplierCode}: ${error.message}`);
        }
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        config_service_1.ConfigService])
], TokenService);
//# sourceMappingURL=token.service.js.map