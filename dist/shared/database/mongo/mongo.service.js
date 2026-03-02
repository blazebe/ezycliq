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
exports.MongoService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
const mongo_config_1 = require("./mongo.config");
const logger_service_1 = require("../../logger/logger.service");
const config_service_1 = require("../../../config/config.service");
const supplier_collection_enum_1 = require("./../enum/supplier-collection.enum");
const decryption_service_1 = require("./../../decryption/decryption.service");
let MongoService = class MongoService {
    config;
    loggerService;
    configService;
    decryptionService;
    connections = new Map();
    isShutdown;
    constructor(config, loggerService, configService, decryptionService) {
        this.config = config;
        this.loggerService = loggerService;
        this.configService = configService;
        this.decryptionService = decryptionService;
    }
    async getConnection(dbName) {
        if (this.connections.has(dbName)) {
            return this.connections.get(dbName);
        }
        const nodeEnv = this.configService.nodeEnv;
        const baseUri = this.config.mongoUri;
        let fullUri;
        if (nodeEnv === 'local')
            fullUri = `${baseUri}${dbName}`;
        else
            fullUri = baseUri.replace('{SUPPLIERDB}', dbName);
        try {
            const connection = await mongoose_1.default.createConnection(fullUri).asPromise();
            this.connections.set(dbName, connection);
            return connection;
        }
        catch (error) {
            this.loggerService.error(`Failed to connect to MongoDB for '${dbName}': ${error.message}`);
            throw new common_1.InternalServerErrorException(`Failed to connect to MongoDB for DB: ${dbName}`);
        }
    }
    async getModel(supplierCode, collectionName) {
        try {
            const dbName = supplierCode.toLowerCase();
            const connection = await this.getConnection(dbName);
            if (connection.models[collectionName]) {
                this.loggerService.log(`Using collection '${collectionName}' from DB '${dbName}'`);
                return connection.models[collectionName];
            }
            const schema = new mongoose_1.Schema({}, { collection: collectionName, strict: false });
            const model = connection.model(collectionName, schema);
            this.loggerService.log(`Configured collection '${collectionName}' in DB '${dbName}'`);
            return model;
        }
        catch (error) {
            this.loggerService.error(`Failed to create the collection ${collectionName} for '${supplierCode}': ${error.message}`);
            throw new common_1.InternalServerErrorException(`Failed to create the collection ${collectionName} for '${supplierCode}'`);
        }
    }
    async onApplicationShutdown(signal) {
        if (!signal) {
            this.loggerService.log('Shutdown called without signal — ignoring.');
            return;
        }
        if (this.isShutdown)
            return;
        this.isShutdown = true;
        this.loggerService.log(`Shutting down MongoDB connections${signal ? ` due to signal: ${signal}` : ''}`);
        const closePromises = [];
        for (const [dbName, connection] of this.connections.entries()) {
            this.loggerService.log(`Closing connection for DB '${dbName}'`);
            closePromises.push(connection.close());
        }
        await Promise.all(closePromises);
        this.loggerService.log('All MongoDB connections closed gracefully');
    }
    async getConfigDocs(supplierCode) {
        if (supplierCode)
            this.loggerService.log(`Getting supplier config for the : ${supplierCode}`);
        const connection = await this.getConnection("admin");
        const modelName = supplier_collection_enum_1.SupplierCollection.CONFIG;
        let configModel;
        if (connection.modelNames().includes(modelName)) {
            configModel = connection.model(modelName);
        }
        else {
            const schema = new mongoose_1.Schema({}, { collection: modelName, strict: false });
            configModel = connection.model(modelName, schema);
        }
        if (!supplierCode) {
            const commonDoc = await configModel.findOne({ Type: "COMMON" }, { Config: 1, _id: 0 });
            if (!commonDoc) {
                this.loggerService.warn(`COMMON config not found in collection'`);
                return null;
            }
            return commonDoc.Config;
        }
        const supplierDoc = await configModel.findOne({ SupCode: supplierCode.toUpperCase() }, { Config: 1, IsActive: 1, _id: 0 });
        if (!supplierDoc) {
            this.loggerService.warn(`No config found for supplierCode: ${supplierCode}'`);
            return null;
        }
        if (!supplierDoc?.IsActive) {
            this.loggerService.warn(`The supplier : ${supplierCode} is deactivated.`);
            return null;
        }
        return supplierDoc?.Config;
    }
    async verifyClientCredentials(supplierCode, clientCode) {
        const connection = await this.getConnection("admin");
        const modelName = supplier_collection_enum_1.SupplierCollection.CREDENTIALS;
        let credentialsModel;
        if (connection.modelNames().includes(modelName)) {
            credentialsModel = connection.model(modelName);
        }
        else {
            const schema = new mongoose_1.Schema({}, { collection: modelName, strict: false });
            credentialsModel = connection.model(modelName, schema);
        }
        const query = { SupCode: supplierCode?.toUpperCase() };
        if (clientCode) {
            query['ClientCode'] = clientCode?.toUpperCase();
        }
        const projection = { Credentials: 1, Encryption: 1, IsActive: 1, _id: 0 };
        const document = await credentialsModel.findOne(query, projection).lean();
        if (!document || !document?.IsActive) {
            this.loggerService.warn(`Supplier credentials not found or inactive for supplier: ${supplierCode}, client: ${clientCode}`);
            return null;
        }
        return document;
    }
    async getCredentialsDocs(supplierCode, clientCode) {
        const credentialsObj = await this.verifyClientCredentials(supplierCode, clientCode);
        if (!credentialsObj || !credentialsObj?.Credentials) {
            this.loggerService.warn(`Credentials not found for supplier: ${supplierCode} client: ${clientCode}`);
            return null;
        }
        if (credentialsObj?.Encryption) {
            this.loggerService.log(`Decryption required. Implementing decryption logic...`);
            return this.decryptionService.decryptObject(credentialsObj?.Credentials);
        }
        return credentialsObj?.Credentials;
    }
};
exports.MongoService = MongoService;
exports.MongoService = MongoService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mongo_config_1.MongoConfig,
        logger_service_1.LoggerService,
        config_service_1.ConfigService,
        decryption_service_1.DecryptionService])
], MongoService);
//# sourceMappingURL=mongo.service.js.map