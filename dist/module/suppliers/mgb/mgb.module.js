"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MgbModule = void 0;
const common_1 = require("@nestjs/common");
const download_service_1 = require("./services/download.service");
const retrieval_service_1 = require("./services/retrieval.service");
const booking_flow_service_1 = require("./services/booking-flow.service");
let MgbModule = class MgbModule {
};
exports.MgbModule = MgbModule;
exports.MgbModule = MgbModule = __decorate([
    (0, common_1.Module)({
        imports: [],
        providers: [download_service_1.MgbDownloadService, retrieval_service_1.MgbRetrievalService, booking_flow_service_1.MgbBookingFlowService],
        exports: [download_service_1.MgbDownloadService, retrieval_service_1.MgbRetrievalService, booking_flow_service_1.MgbBookingFlowService],
    })
], MgbModule);
//# sourceMappingURL=mgb.module.js.map