"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseModule = void 0;
const mongo_config_1 = require("./mongo/mongo.config");
const app_constants_1 = require("../../common/constants/app.constants");
const common_1 = require("@nestjs/common");
const config_service_1 = require("../../config/config.service");
const config_module_1 = require("../../config/config.module");
const mongo_service_1 = require("./mongo/mongo.service");
const decryption_module_1 = require("./../decryption/decryption.module");
let DatabaseModule = class DatabaseModule {
};
exports.DatabaseModule = DatabaseModule;
exports.DatabaseModule = DatabaseModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [config_module_1.ConfigModule, decryption_module_1.DecryptionModule],
        providers: [
            mongo_config_1.MongoConfig,
            mongo_service_1.MongoService,
            {
                provide: app_constants_1.DATABASE_SERVICE,
                useFactory: (configService, mongoService) => {
                    if (true) {
                        return mongoService;
                    }
                },
                inject: [config_service_1.ConfigService, mongo_service_1.MongoService],
            },
        ],
        exports: [app_constants_1.DATABASE_SERVICE],
    })
], DatabaseModule);
//# sourceMappingURL=database.module.js.map