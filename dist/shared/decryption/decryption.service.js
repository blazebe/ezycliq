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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DecryptionService = void 0;
const common_1 = require("@nestjs/common");
const crypto = require("crypto");
const config_service_1 = require("../../config/config.service");
const logger_service_1 = require("../logger/logger.service");
let DecryptionService = class DecryptionService {
    configService;
    loggerService;
    ALGORITHM;
    IV_LENGTH = 12;
    KEY;
    constructor(configService, loggerService) {
        this.configService = configService;
        this.loggerService = loggerService;
        const secretKey = this.configService.getEncryptionKey;
        this.ALGORITHM = this.configService.getEncryptionAlgorithms;
        this.KEY = crypto.scryptSync(secretKey, 'salt', 32);
    }
    encrypt(plainText) {
        try {
            const iv = crypto.randomBytes(this.IV_LENGTH);
            const cipher = crypto.createCipheriv(this.ALGORITHM, this.KEY, iv);
            const encrypted = Buffer.concat([
                cipher.update(plainText, 'utf8'),
                cipher.final(),
            ]);
            const tag = cipher.getAuthTag();
            return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
        }
        catch (error) {
            this.loggerService.error(`Encryption failed: ${error.message}`);
            return null;
        }
    }
    decrypt(encryptedValue) {
        try {
            const [ivHex, tagHex, encryptedHex] = encryptedValue.split(':');
            const iv = Buffer.from(ivHex, 'hex');
            const tag = Buffer.from(tagHex, 'hex');
            const encrypted = Buffer.from(encryptedHex, 'hex');
            const decipher = crypto.createDecipheriv(this.ALGORITHM, this.KEY, iv);
            decipher.setAuthTag(tag);
            const decrypted = Buffer.concat([
                decipher.update(encrypted),
                decipher.final(),
            ]);
            return decrypted.toString('utf8');
        }
        catch (error) {
            this.loggerService.error(`Decryption failed or data is corrupted: ${error.message}`);
            return null;
        }
    }
    isEncrypted(value) {
        if (typeof value !== 'string')
            return false;
        const parts = value.split(':');
        return (parts.length === 3 &&
            parts.every(part => /^[0-9a-f]+$/i.test(part)));
    }
    decryptObject(obj) {
        try {
            if (typeof obj === 'string') {
                return (this.isEncrypted(obj) ? this.decrypt(obj) : obj);
            }
            if (!obj || typeof obj !== 'object')
                return obj;
            if (Array.isArray(obj)) {
                return obj.map(item => {
                    try {
                        return this.decryptObject(item);
                    }
                    catch {
                        return null;
                    }
                });
            }
            const decryptedObj = {};
            for (const [key, value] of Object.entries(obj)) {
                try {
                    decryptedObj[key] = this.decryptObject(value);
                }
                catch (err) {
                    this.loggerService.warn(`Failed to decrypt key '${key}': ${err.message}`);
                    decryptedObj[key] = null;
                }
            }
            return decryptedObj;
        }
        catch (err) {
            this.loggerService.error(`Failed to decrypt object: ${err.message}`);
            return null;
        }
    }
    decryptValueByKey(obj, keyToDecrypt) {
        try {
            const value = obj?.[keyToDecrypt];
            if (typeof value === 'string' && this.isEncrypted(value)) {
                return this.decrypt(value);
            }
            return value ?? null;
        }
        catch (err) {
            this.loggerService.error(`Failed to decrypt value by key '${keyToDecrypt}': ${err.message}`);
            return null;
        }
    }
};
exports.DecryptionService = DecryptionService;
exports.DecryptionService = DecryptionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_service_1.ConfigService,
        logger_service_1.LoggerService])
], DecryptionService);
//# sourceMappingURL=decryption.service.js.map