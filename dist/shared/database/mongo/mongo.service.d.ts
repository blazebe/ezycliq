import { OnApplicationShutdown } from '@nestjs/common';
import mongoose, { Connection } from 'mongoose';
import { MongoConfig } from './mongo.config';
import { LoggerService } from '../../logger/logger.service';
import { ConfigService } from '../../../config/config.service';
import { SupplierCollection } from './../enum/supplier-collection.enum';
import { DecryptionService } from './../../decryption/decryption.service';
export declare class MongoService implements OnApplicationShutdown {
    private readonly config;
    private readonly loggerService;
    private readonly configService;
    private readonly decryptionService;
    private connections;
    isShutdown: boolean;
    constructor(config: MongoConfig, loggerService: LoggerService, configService: ConfigService, decryptionService: DecryptionService);
    getConnection(dbName: string): Promise<Connection>;
    getModel(supplierCode: string, collectionName: SupplierCollection): Promise<mongoose.Model<any, {}, {}, {}, any, any> | mongoose.Model<{}, {}, {}, {}, mongoose.Document<unknown, {}, {}, {}> & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
        collection: SupplierCollection;
        strict: false;
    }, {}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{}>, {}> & mongoose.FlatRecord<{}> & Required<{
        _id: unknown;
    }> & {
        __v: number;
    }>>>;
    onApplicationShutdown(signal?: string): Promise<void>;
    getConfigDocs(supplierCode?: string): Promise<any | null>;
    verifyClientCredentials(supplierCode: string, clientCode?: string | null): Promise<Record<string, any> | null>;
    getCredentialsDocs(supplierCode: string, clientCode?: string | null): Promise<Record<string, any> | null>;
}
