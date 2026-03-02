"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const hotel_module_1 = require("./module/hotel/hotel.module");
const app_controller_1 = require("./app.controller");
const shared_module_1 = require("./shared/shared.module");
const supplier_module_1 = require("./module/suppliers/supplier.module");
const common_1 = require("@nestjs/common");
const config_module_1 = require("./config/config.module");
const session_id_middleware_1 = require("./common/middleware/session-id.middleware");
const trim_request_middleware_1 = require("./common/middleware/trim-request.middleware");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(trim_request_middleware_1.RequestTrimMiddleware, session_id_middleware_1.SessionIdMiddleware)
            .forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [config_module_1.ConfigModule, shared_module_1.SharedModule, supplier_module_1.SupplierModule, hotel_module_1.HotelModule],
        controllers: [app_controller_1.AppController],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map