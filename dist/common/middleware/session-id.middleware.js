"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SessionIdMiddleware_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionIdMiddleware = void 0;
const common_1 = require("@nestjs/common");
const session_service_1 = require("../../shared/session/session.service");
let SessionIdMiddleware = SessionIdMiddleware_1 = class SessionIdMiddleware {
    sessionService;
    logger = new common_1.Logger(SessionIdMiddleware_1.name);
    constructor(sessionService) {
        this.sessionService = sessionService;
    }
    use(req, res, next) {
        this.sessionService.runWithSession(req, () => {
            next();
        });
    }
};
exports.SessionIdMiddleware = SessionIdMiddleware;
exports.SessionIdMiddleware = SessionIdMiddleware = SessionIdMiddleware_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_service_1.SessionService])
], SessionIdMiddleware);
//# sourceMappingURL=session-id.middleware.js.map