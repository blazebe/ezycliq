import { IGteSupplierRequest, SearchCriteria } from "./../../../hotel/interface/hotel-search.interface";
export declare const buildSupplierSearchRequest: (searchCriteria: SearchCriteria, hotelCodes: string[], currency: string, nightPrice: boolean) => IGteSupplierRequest;
