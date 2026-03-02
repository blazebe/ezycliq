import { SearchCriteria } from "./../../../hotel/interface/hotel-search.interface";
export declare const buildSupplierSearchRequest: (searchCriteria: SearchCriteria, searchRequestType: any, supplierCredentialsDocs: any, language: string, currency: string) => {
    City: any;
    Hotels: {
        Code: never[];
    };
    Login: {
        AgencyCode: any;
        Username: any;
        Password: any;
    };
    Nationality: string;
    Country: string;
    CheckIn: string;
    CheckOut: string;
    Rooms: {
        Room: any[];
    };
    Currency: string;
    Language: string;
    AvailFlag: boolean;
    MaxNoOfHotel: string;
    DetailLevel: string;
} | {
    City: string;
    Hotels: {
        Code: any;
    };
    Login: {
        AgencyCode: any;
        Username: any;
        Password: any;
    };
    Nationality: string;
    Country: string;
    CheckIn: string;
    CheckOut: string;
    Rooms: {
        Room: any[];
    };
    Currency: string;
    Language: string;
    AvailFlag: boolean;
    MaxNoOfHotel: string;
    DetailLevel: string;
};
