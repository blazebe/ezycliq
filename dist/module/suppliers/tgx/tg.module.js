"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TgModule = void 0;
const common_1 = require("@nestjs/common");
const download_service_1 = require("./services/download.service");
const retrieval_services_1 = require("./services/retrieval.services");
const supplier_prefix_service_1 = require("./services/supplier-prefix.service");
const booking_flow_service_1 = require("./services/booking-flow.service");
const booking_flow_request_parse_module_1 = require("./../../hotel/utils/booking-flow-request-parse.module");
let TgModule = class TgModule {
};
exports.TgModule = TgModule;
exports.TgModule = TgModule = __decorate([
    (0, common_1.Module)({
        imports: [(0, common_1.forwardRef)(() => booking_flow_request_parse_module_1.BookingFlowRequestParseModule)],
        providers: [download_service_1.TgDownloadService, retrieval_services_1.TgRetrievalService, supplier_prefix_service_1.SupplierPrefixService, booking_flow_service_1.TgBookingFlowService],
        exports: [download_service_1.TgDownloadService, retrieval_services_1.TgRetrievalService, supplier_prefix_service_1.SupplierPrefixService, booking_flow_service_1.TgBookingFlowService],
    })
], TgModule);
//# sourceMappingURL=tg.module.js.map