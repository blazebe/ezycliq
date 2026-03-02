"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestTrimMiddleware = void 0;
const common_1 = require("@nestjs/common");
let RequestTrimMiddleware = class RequestTrimMiddleware {
    use(req, res, next) {
        if (req.body && typeof req.body === 'object') {
            req.body = this.trimObject(req.body);
        }
        if (req.headers && typeof req.headers === 'object') {
            req.headers = this.trimObject(req.headers);
        }
        next();
    }
    trimObject(obj) {
        const trimmed = {};
        for (const key in obj) {
            const value = obj[key];
            if (typeof value === 'string') {
                trimmed[key] = value.trim();
            }
            else if (Array.isArray(value)) {
                trimmed[key] = value.map((v) => typeof v === 'string' ? v.trim() : v);
            }
            else if (typeof value === 'object' && value !== null) {
                trimmed[key] = this.trimObject(value);
            }
            else {
                trimmed[key] = value;
            }
        }
        return trimmed;
    }
};
exports.RequestTrimMiddleware = RequestTrimMiddleware;
exports.RequestTrimMiddleware = RequestTrimMiddleware = __decorate([
    (0, common_1.Injectable)()
], RequestTrimMiddleware);
//# sourceMappingURL=trim-request.middleware.js.map