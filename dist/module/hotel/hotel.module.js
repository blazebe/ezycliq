"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HotelModule = void 0;
const booking_flow_request_parse_module_1 = require("./utils/booking-flow-request-parse.module");
const loka_module_1 = require("./../suppliers/loka/loka.module");
const gte_module_1 = require("./../suppliers/gte/gte.module");
const hotel_controller_1 = require("./controllers/hotel.controller");
const common_1 = require("@nestjs/common");
const tboh_module_1 = require("./../suppliers/tboh/tboh.module");
const rthwk_module_1 = require("./../suppliers/rthwk/rthwk.module");
const tmk_module_1 = require("./../suppliers/tmk/tmk.module");
const tg_module_1 = require("../suppliers/tgx/tg.module");
const mgb_module_1 = require("./../suppliers/mgb/mgb.module");
let HotelModule = class HotelModule {
};
exports.HotelModule = HotelModule;
exports.HotelModule = HotelModule = __decorate([
    (0, common_1.Module)({
        imports: [booking_flow_request_parse_module_1.BookingFlowRequestParseModule, gte_module_1.GteModule, loka_module_1.LokaModule, tboh_module_1.TbohModule, rthwk_module_1.RthwkModule, tg_module_1.TgModule, tmk_module_1.TmkModule, mgb_module_1.MgbModule],
        controllers: [hotel_controller_1.HotelController],
    })
], HotelModule);
//# sourceMappingURL=hotel.module.js.map