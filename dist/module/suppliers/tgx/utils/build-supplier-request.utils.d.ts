import { SearchCriteriaDto } from './../../../hotel/dto/hotel-request.dto';
export declare const buildSupplierSearchRequest: (searchCriteria: SearchCriteriaDto, hotelCodes: string[], supplierConfigDocs: any, supplierConfig: any, supplierCredentialsDocs: any) => {
    query: string;
};
