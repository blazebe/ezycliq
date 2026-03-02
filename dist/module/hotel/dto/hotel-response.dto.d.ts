declare class AdditionalInfo {
    refundable: 'y' | 'n';
    facilities: string[] | [];
    mealType: any;
    prefered: 'y' | 'n';
    payAtHotel: 'y' | 'n';
    offers: any;
    mappingId: string;
}
declare class HotelInfo {
    description: string;
    rating: string;
    location: string;
    address: string;
    images: string[];
    latitude: string;
    longitude: string;
}
declare class CancellationPolicy {
    fromDate: string;
    toDate: string;
    supplierPrice: string;
    index: string;
}
declare class BookingInfo {
    [key: string]: any;
}
declare class Room {
    index: string;
    roomCodes: string[];
    roomTypes: string[];
    mealCode: string;
    mealType: string;
    supplierCurrency: string;
    supplierPrice: string;
    refundable: 'y' | 'n';
    roomLeft: string;
    policies: CancellationPolicy[] | null;
    bookingInfo: BookingInfo;
}
export declare class HotelResponseSchema {
    index: string;
    supplierCode: string;
    hotelCode: string;
    hotelName: string;
    countryCode: string;
    cityCode: string;
    additionalInfo: AdditionalInfo;
    hotelInfo: HotelInfo;
    rooms: Room[];
}
export declare class HotelResponseDto {
    hotels: HotelResponseSchema[] | null;
}
export {};
