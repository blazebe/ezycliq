"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LokaModule = void 0;
const common_1 = require("@nestjs/common");
const booking_flow_service_1 = require("./services/booking-flow.service");
const retrieval_service_1 = require("./services/retrieval.service");
const download_service_1 = require("./services/download.service");
const token_service_1 = require("./services/token.service");
const booking_flow_request_parse_module_1 = require("./../../hotel/utils/booking-flow-request-parse.module");
let LokaModule = class LokaModule {
};
exports.LokaModule = LokaModule;
exports.LokaModule = LokaModule = __decorate([
    (0, common_1.Module)({
        imports: [(0, common_1.forwardRef)(() => booking_flow_request_parse_module_1.BookingFlowRequestParseModule)],
        providers: [download_service_1.LokaDownloadService, retrieval_service_1.LokaRetrievalService, token_service_1.TokenService, booking_flow_service_1.LokaBookingFlowService],
        exports: [download_service_1.LokaDownloadService, retrieval_service_1.LokaRetrievalService, token_service_1.TokenService, booking_flow_service_1.LokaBookingFlowService],
    })
], LokaModule);
//# sourceMappingURL=loka.module.js.map