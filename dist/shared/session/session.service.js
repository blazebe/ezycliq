"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SessionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionService = void 0;
const common_1 = require("@nestjs/common");
const async_hooks_1 = require("async_hooks");
function generateGUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
const asyncLocalStorage = new async_hooks_1.AsyncLocalStorage();
let SessionService = SessionService_1 = class SessionService {
    logger = new common_1.Logger(SessionService_1.name);
    runWithSession(req, callback) {
        let sessionId = req.headers['sessionid'];
        if (!sessionId) {
            sessionId = generateGUID();
        }
        asyncLocalStorage.run({ sessionId }, () => {
            callback();
        });
    }
    getCurrentSession() {
        const store = asyncLocalStorage.getStore();
        const sessionId = store?.sessionId;
        return sessionId;
    }
};
exports.SessionService = SessionService;
exports.SessionService = SessionService = SessionService_1 = __decorate([
    (0, common_1.Injectable)()
], SessionService);
//# sourceMappingURL=session.service.js.map