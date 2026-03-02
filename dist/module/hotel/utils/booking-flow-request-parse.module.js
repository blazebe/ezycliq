"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingFlowRequestParseModule = void 0;
const common_1 = require("@nestjs/common");
const search_request_parse_utils_1 = require("./search-request-parse.utils");
const booking_request_parse_utils_1 = require("./booking-request-parse.utils");
const gte_module_1 = require("./../../suppliers/gte/gte.module");
const loka_module_1 = require("./../../suppliers/loka/loka.module");
const tboh_module_1 = require("./../../suppliers/tboh/tboh.module");
const rthwk_module_1 = require("./../../suppliers/rthwk/rthwk.module");
const tmk_module_1 = require("./../../suppliers/tmk/tmk.module");
const tg_module_1 = require("../../suppliers/tgx/tg.module");
let BookingFlowRequestParseModule = class BookingFlowRequestParseModule {
};
exports.BookingFlowRequestParseModule = BookingFlowRequestParseModule;
exports.BookingFlowRequestParseModule = BookingFlowRequestParseModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => gte_module_1.GteModule),
            (0, common_1.forwardRef)(() => loka_module_1.LokaModule),
            (0, common_1.forwardRef)(() => tboh_module_1.TbohModule),
            (0, common_1.forwardRef)(() => rthwk_module_1.RthwkModule),
            (0, common_1.forwardRef)(() => tg_module_1.TgModule),
            (0, common_1.forwardRef)(() => tmk_module_1.TmkModule),
        ],
        providers: [search_request_parse_utils_1.SearchRequestParseUtils, booking_request_parse_utils_1.BookingRequestParseUtils],
        exports: [search_request_parse_utils_1.SearchRequestParseUtils, booking_request_parse_utils_1.BookingRequestParseUtils],
    })
], BookingFlowRequestParseModule);
//# sourceMappingURL=booking-flow-request-parse.module.js.map