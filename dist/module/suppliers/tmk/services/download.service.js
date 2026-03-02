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
exports.TmkDownloadService = void 0;
const common_1 = require("@nestjs/common");
const app_constants_1 = require("../../../../common/constants/app.constants");
const logger_service_1 = require("../../../../shared/logger/logger.service");
const supplier_collection_enum_1 = require("./../../../../shared/database/enum/supplier-collection.enum");
let TmkDownloadService = class TmkDownloadService {
    databaseService;
    loggerService;
    constructor(databaseService, loggerService) {
        this.databaseService = databaseService;
        this.loggerService = loggerService;
    }
    async downloadCountry(supplierCode, signal) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async downloadCity(supplierCode, signal) {
        this.loggerService.warn(`This method is not defined for supplier : ${supplierCode}`);
        throw new common_1.HttpException(`This method is not defined for supplier : ${supplierCode}`, 400);
    }
    async downloadHotel(supplierCode, signal) {
        this.loggerService.log(`--- Starting Adding Hotel Codes to city collection process for supplier: ${supplierCode} ---`);
        const onAbort = () => this.loggerService.warn("Adding Hotel Codes Process aborted by client.");
        signal.addEventListener("abort", onAbort, { once: true });
        try {
            const countryModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.COUNTRY);
            const cityModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.CITY);
            const hotelModel = await this.databaseService.getModel(supplierCode, supplier_collection_enum_1.SupplierCollection.HOTELS);
            const result = await this.processDownloadHotel(countryModel, cityModel, hotelModel, signal);
            if (signal.aborted) {
                this.loggerService.warn("Adding Hotel codes Process aborted..");
                return { success: false, message: "Request aborted by client" };
            }
            if (result) {
                this.loggerService.log(`--- Hotels Code successfully added to city collection for supplier: ${supplierCode} ---`);
                return {
                    success: true,
                    message: "Hotels code Successfully added to city collection ",
                };
            }
            else {
                this.loggerService.log("No data found for the hotel details.");
                return {
                    success: true,
                    message: `No hotel data found from the ${supplierCode} API.`,
                };
            }
        }
        catch (error) {
            if (signal.aborted || error.name === "AbortError") {
                this.loggerService.warn("Adding Hotel Codes aborted during exception");
                return {
                    success: false,
                    message: "Request aborted by client"
                };
            }
            this.loggerService.error("Error occurred during hotel details data download", error.stack || error.message);
            return null;
        }
        finally {
            signal.removeEventListener("abort", onAbort);
        }
    }
    async processDownloadHotel(countryModel, cityModel, hotelModel, signal) {
        const countryData = await countryModel.find({}, { country_code: 1, country_name: 1, IsDownloaded: 1, _id: 0 });
        this.loggerService.log(`We have ${countryData?.length} countries to process.`);
        for (const countryObj of countryData) {
            if (signal.aborted) {
                this.loggerService.warn("Adding Hotel codes Process aborted..");
                return false;
            }
            const countryCode = countryObj?.country_code;
            if (!countryObj?.IsDownloaded) {
                this.loggerService.log(`Adding Hotel Codes to city collection started for country ${countryCode}`);
                const cities = await cityModel.find({ country_code: countryCode }, { city_code: 1, _id: 0 }).sort({ country_code: 1 });
                this.loggerService.log(`There are ${cities?.length} cities present in country : ${countryObj?.country_name} ( ${countryCode} )`);
                const cityCodeArray = cities.map(code => Number(code?.city_code));
                let allCitiesProcessed = true;
                for (const cityCode of cityCodeArray) {
                    try {
                        if (signal.aborted) {
                            this.loggerService.warn("Adding Hotel codes Process aborted..");
                            return false;
                        }
                        this.loggerService.log(`Adding hotelcodes for city: ${cityCode}`);
                        const hotelData = await hotelModel.find({ city_code: cityCode }, { hotel_id: 1, _id: 0 }).sort({ city_code: 1 });
                        const hotelCodeArray = hotelData.map(obj => obj?.hotel_id?.toString());
                        this.loggerService.log(`Got ${hotelCodeArray?.length} hotels code for this city : ${cityCode}`);
                        this.loggerService.log(`Inserting the hotel codes to city collection`);
                        await cityModel.updateOne({ city_code: cityCode.toString() }, { $set: { hotelCodes: hotelCodeArray } }).sort({ city_code: 1 });
                        this.loggerService.log(`Successfully added hotel codes for city : ${cityCode}`);
                    }
                    catch (err) {
                        this.loggerService.error(`Error processing city ${cityCode}: ${err.message}`);
                        allCitiesProcessed = false;
                        break;
                    }
                }
                if (allCitiesProcessed) {
                    this.loggerService.log(`Hotel Codes successfully added for country : ${countryCode}`);
                    await countryModel.updateOne({ country_code: countryCode }, { $set: { IsDownloaded: true, lastDownloaded: new Date() } });
                }
                else {
                    this.loggerService.warn(`Skipped updating IsDownloaded for ${countryCode} due to errors`);
                }
            }
            else {
                this.loggerService.log(`Hotel Code already added for country : ${countryCode}`);
            }
        }
        return true;
    }
};
exports.TmkDownloadService = TmkDownloadService;
exports.TmkDownloadService = TmkDownloadService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_constants_1.DATABASE_SERVICE)),
    __metadata("design:paramtypes", [Object, logger_service_1.LoggerService])
], TmkDownloadService);
//# sourceMappingURL=download.service.js.map