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
exports.RthwkDownloadService = void 0;
const common_1 = require("@nestjs/common");
const batch_utils_1 = require("../../../../common/utils/batch-utils");
const config_service_1 = require("../../../../config/config.service");
const app_constants_1 = require("../../../../common/constants/app.constants");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const supplier_collection_enum_1 = require("./../../../../shared/database/enum/supplier-collection.enum");
let RthwkDownloadService = class RthwkDownloadService {
    databaseService;
    loggerService;
    configService;
    constructor(databaseService, loggerService, configService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
        this.configService = configService;
    }
    async downloadCountry(supplierCode, signal) {
        this.loggerService.log(`Starting country extraction from city collection for supplierCode: ${supplierCode}`);
        try {
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            this.loggerService.log(`Fetching all city documents from city collection...`);
            let cities;
            try {
                cities = await cityModel.find({}).lean();
            }
            catch (error) {
                if (error.name === 'AbortError' || signal.aborted) {
                    this.loggerService.warn('Country extraction aborted by client during city collection fetch.');
                    return { success: false, message: 'Request aborted by client' };
                }
                throw error;
            }
            this.loggerService.log(`Fetched ${cities.length} city documents.`);
            if (!cities.length) {
                this.loggerService.warn('No city documents found in the city collection.');
                return { success: true, message: 'No city records available to extract country data.' };
            }
            const countryMap = new Map();
            for (const city of cities) {
                if (!city.country_code || !city.country_name)
                    continue;
                if (!countryMap.has(city.country_code)) {
                    countryMap.set(city.country_code, {
                        country_code: city.country_code,
                        country_name: { key: 'en', value: city.country_name.en || '' }
                    });
                }
            }
            const countries = Array.from(countryMap.values());
            const bulkOps = countries.map(country => ({
                updateOne: {
                    filter: { country_code: country.country_code },
                    update: {
                        $set: {
                            country_code: country.country_code,
                            country_name: country.country_name.value
                        }
                    },
                    upsert: true,
                }
            }));
            this.loggerService.log(`Saving ${bulkOps.length} countries to country collection...`);
            await countryModel.bulkWrite(bulkOps);
            this.loggerService.log('Countries saved successfully.');
            return {
                success: true,
                message: 'Country extraction and saving process completed successfully.'
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('Country extraction aborted during processing.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during country extraction from city collection', error.stack || error.message);
            return null;
        }
    }
    async downloadCity(supplierCode, signal) {
        this.loggerService.log(`Starting city extraction from region collection for supplierCode: ${supplierCode}`);
        try {
            const regionModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.REGION);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const commonConfigDoc = await this.databaseService.getConfigDocs();
            if (!commonConfigDoc || !commonConfigDoc.SAVED_CITY_BATCH_SIZE) {
                this.loggerService.warn(`Download Config does not Exist for this supplier.`);
                return null;
            }
            const savedCityBatchSize = commonConfigDoc.SAVED_CITY_BATCH_SIZE;
            this.loggerService.log(`Fetching documents with type 'City' from region collection...`);
            let cityData;
            try {
                cityData = await regionModel.find({ type: 'City' }).lean();
            }
            catch (error) {
                if (error.name === 'AbortError' || signal.aborted) {
                    this.loggerService.warn('City extraction aborted by client during region collection fetch.');
                    return { success: false, message: 'Request aborted by client' };
                }
                throw error;
            }
            this.loggerService.log(`Fetched ${cityData.length} cities from region collection.`);
            if (!cityData.length) {
                this.loggerService.warn('No city documents found in region collection.');
                return {
                    success: true,
                    message: `No cities found in the region collection for supplier ${supplierCode}.`,
                };
            }
            const cityBatches = (0, batch_utils_1.batchdata)(cityData, savedCityBatchSize);
            for (const batch of cityBatches) {
                if (signal.aborted) {
                    this.loggerService.warn('City extraction aborted before saving in the database.');
                    return { success: false, message: 'Request aborted by client' };
                }
                const bulkOps = batch.map(city => {
                    const { _id, ...cityWithoutId } = city;
                    return {
                        updateOne: {
                            filter: { id: city.id },
                            update: { $set: cityWithoutId },
                            upsert: true,
                        },
                    };
                });
                this.loggerService.log(`Saving batch of ${bulkOps.length} city records to city collection.`);
                await cityModel.bulkWrite(bulkOps);
                this.loggerService.log('Batch saved successfully.');
            }
            this.loggerService.log('City documents successfully saved to city collection.');
            return {
                success: true,
                message: 'City extraction and saving process completed successfully.',
            };
        }
        catch (error) {
            if (signal.aborted) {
                this.loggerService.warn('City extraction aborted during processing.');
                return { success: false, message: 'Request aborted by client' };
            }
            this.loggerService.error('Error occurred during city extraction from region collection', error.stack || error.message);
            return null;
        }
    }
    async downloadHotel(supplierCode, signal) {
        this.loggerService.warn(`This service is not found for supplier : ${supplierCode}`);
        return null;
    }
};
exports.RthwkDownloadService = RthwkDownloadService;
exports.RthwkDownloadService = RthwkDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService,
        config_service_1.ConfigService])
], RthwkDownloadService);
//# sourceMappingURL=download.service.js.map