"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DecryptionModule = void 0;
const common_1 = require("@nestjs/common");
const decryption_service_1 = require("./decryption.service");
let DecryptionModule = class DecryptionModule {
};
exports.DecryptionModule = DecryptionModule;
exports.DecryptionModule = DecryptionModule = __decorate([
    (0, common_1.Module)({
        providers: [decryption_service_1.DecryptionService],
        exports: [decryption_service_1.DecryptionService],
    })
], DecryptionModule);
//# sourceMappingURL=decryption.module.js.map