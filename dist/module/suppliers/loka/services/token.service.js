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
const supplier_collection_enum_1 = require("../../../../shared/database/enum/supplier-collection.enum");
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
        const tokenModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.TOKEN);
        const existingToken = await tokenModel.findOne({}).sort({ expiresAt: -1 });
        if (existingToken && new Date(existingToken.expiresAt) > currentUtcTime) {
            this.loggerService.log(`Using valid cached token for supplierCode: ${supplierCode}`);
            return existingToken;
        }
        this.loggerService.log(`No valid token found for ${supplierCode}, requesting new one...`);
        const lokaConfigDoc = await this.databaseService.getConfigDocs(supplierCode);
        if (!lokaConfigDoc || !lokaConfigDoc?.AUTH_TOKEN_GENRATION_URL) {
            this.loggerService.warn(`Configuration Doesn't exist for this supplier`);
            return null;
        }
        const lokaCredentialsDoc = await this.databaseService.getCredentialsDocs(supplierCode, clientCode);
        if (!lokaCredentialsDoc || !lokaCredentialsDoc?.AUTH_CLIENT_ID || !lokaCredentialsDoc?.AUTH_CLIENT_SECRET) {
            this.loggerService.warn(`Error Occured while getting Credentials`);
            return null;
        }
        const authTokenUrl = lokaConfigDoc.AUTH_TOKEN_GENRATION_URL;
        const clientId = lokaCredentialsDoc.AUTH_CLIENT_ID;
        const clientSecret = lokaCredentialsDoc.AUTH_CLIENT_SECRET;
        const tokenBody = new URLSearchParams({
            client_secret: clientSecret,
            client_id: clientId,
        });
        const axiosConfig = {
            method: 'POST',
            url: authTokenUrl,
            data: tokenBody,
        };
        const token = await (0, axios_1.default)({
            ...axiosConfig,
            validateStatus: () => true,
        });
        if (token.status !== 200) {
            this.loggerService.error(`Failed to fetch token for ${supplierCode}, status: ${token.status}`);
            throw new Error(`API returned status ${token.status}`);
        }
        const newTokenData = token.data;
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        const tokenDoc = {
            ...newTokenData,
            expiresAt,
        };
        await tokenModel.create(tokenDoc);
        this.loggerService.log(`New token saved for ${supplierCode}.`);
        return tokenDoc;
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