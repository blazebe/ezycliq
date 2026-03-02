"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TbohModule = void 0;
const common_1 = require("@nestjs/common");
const retrieval_services_1 = require("./services/retrieval.services");
const booking_flow_service_1 = require("./services/booking-flow.service");
const booking_flow_request_parse_module_1 = require("./../../hotel/utils/booking-flow-request-parse.module");
const download_service_1 = require("./services/download.service");
let TbohModule = class TbohModule {
};
exports.TbohModule = TbohModule;
exports.TbohModule = TbohModule = __decorate([
    (0, common_1.Module)({
        imports: [(0, common_1.forwardRef)(() => booking_flow_request_parse_module_1.BookingFlowRequestParseModule)],
        providers: [retrieval_services_1.TbohRetrievalService, booking_flow_service_1.TbohBookingFlowService, download_service_1.TbohDownloadService],
        exports: [retrieval_services_1.TbohRetrievalService, booking_flow_service_1.TbohBookingFlowService, download_service_1.TbohDownloadService],
    })
], TbohModule);
//# sourceMappingURL=tboh.module.js.map