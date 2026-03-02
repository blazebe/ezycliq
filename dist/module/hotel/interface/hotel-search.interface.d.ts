interface Room {
    adults: number;
    children: number[];
}
interface SupplierPreferences {
    nationality: string;
    checkin: string;
    currency: string;
    nights: number;
    nightly_price: string | boolean;
}
export interface SearchCriteria {
    Version: string;
    SearchTime: string;
    Stay: {
        CheckIn: string;
        CheckOut: string;
        Nights: string;
        CountryName: string;
        CountryCode: string;
        CityName: string;
        CityCode: string;
        Nationality: string;
        Latitude: string | null;
        Longitude: string | null;
        JourneyType: string;
        NationalityName: string;
    };
    Rooms: {
        Room: any;
    };
    Filters: {
        HotelName: string;
        HotelCode: string;
        StarRating: string;
        TwoStep: string;
        StarRatingUI: string;
    };
    Suppliers: string;
    Supplier: {
        Code: string;
        CountryCode: string;
        CityCodes: string[];
        HotelCodes: string[];
        Credentials: ISupplierConfig;
        bookingInfo: any;
    };
}
export interface ISupplierConfig {
    BrokerCode: string;
    BrokerId: string;
    SuppPrdId: string;
    SuppId: string;
    SearchAPIUrl: string;
    UserName: string;
    BufferDays: string;
    Password: string;
    SearchURL: string;
    ReviewURL: string;
    BookURL: string;
    CancelURL: string;
    PrebookURL: string;
    BookingDetailURL: string;
    GetHotelsURL: string;
    GetHotelDetailsURL: string;
    GetHotelCodesURL: string;
    NightlyPrice: string;
    Email: string;
    Phone: string;
    Currency: string;
    SearchTimeOut?: string;
    ThreadHotel?: string;
    TimeOut?: string;
}
export interface ICancellationPolicy {
    fromDate: string;
    toDate: string;
    supplierPrice: string;
}
export interface IConfigValuesForTboh {
    IsDetailedResponse: boolean;
    ResponseTime: number;
}
export interface IGteSupplierRequest {
    hotel_codes: number[];
    preferences: SupplierPreferences;
    rooms: Room[];
}
export interface ITbohSupplierRequest {
    CheckIn: string;
    CheckOut: string;
    HotelCodes: string;
    GuestNationality: string;
    PaxRooms: {
        Adults: number;
        Children: number;
        ChildrenAges: number[] | [];
    }[];
    ResponseTime: number;
    IsDetailedResponse: boolean;
}
export interface IRthwkSupplierRequest {
    checkin: string;
    checkout: string;
    residency: string;
    language: string;
    guests: any;
    ids: string[];
    currency: string;
}
export {};
