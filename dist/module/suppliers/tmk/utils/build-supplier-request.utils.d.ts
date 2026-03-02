import { SearchCriteria } from "./../../../hotel/interface/hotel-search.interface";
export declare const buildSupplierSearchRequest: (searchCriteria: SearchCriteria, hotelCodes: string[], langCode: any) => {
    checkinDate: string | null;
    checkoutDate: string | null;
    hotelIds: string[];
    nationality: string;
    searchRooms: {
        Room: number;
        adult: number;
        child: number;
        childAge: number[];
    }[];
    langCode: any;
};
export declare const buildSupplierReviewRequest: (searchCriteria: SearchCriteria, hotelCode: any, supplierConfigDocs: any) => {
    checkinDate: string | null;
    checkoutDate: string | null;
    hotelCode: any;
    nationality: string;
    searchRooms: {
        Room: number;
        adult: number;
        child: number;
        childAge: number[];
    }[];
    langCode: any;
    Session_Id: any;
    Currency: string;
    includeStaticData: any;
};
export declare const buildSupplierPreBookRequest: (searchCriteria: SearchCriteria, hotelCode: string) => {
    hotelCode: string;
    sid: any;
    rate: {
        rateGroupKey: any;
    }[];
};
export declare const buildSupplierBookingRequest: (searchCriteria: SearchCriteria, paymentMode: string) => {
    Pax: any;
    Sid: any;
    Rate: {
        RateGroupKey: any;
    }[];
    SpecialRequest: any;
    PaymentMode: string;
};
export declare const buildSupplierCancellationRequest: (searchCriteria: any) => {
    booking_id: any;
    cancellation_flag: any;
    Sid: any;
    reason_code: any;
    cancellation_comments: any;
    Key: any;
    Amount: string;
    selectKey: null;
};
