import { ConfigService } from '../../config/config.service';
import { LoggerService } from '../logger/logger.service';
export declare class DecryptionService {
    private readonly configService;
    private readonly loggerService;
    private readonly ALGORITHM;
    private readonly IV_LENGTH;
    private readonly KEY;
    constructor(configService: ConfigService, loggerService: LoggerService);
    encrypt(plainText: string): string | null;
    decrypt(encryptedValue: string): string | null;
    private isEncrypted;
    decryptObject<T>(obj: T): T | null;
    decryptValueByKey<T extends object>(obj: T, keyToDecrypt: string): string | null;
}
