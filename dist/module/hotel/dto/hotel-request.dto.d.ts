declare class Agency {
    Currency: string;
}
declare class Master {
    SessionId: string;
    SearchId: string;
    CompanyCode: string;
    CompanyCurrency: string;
    Channel: string;
    CultureCode: string;
    IPAddress: string;
    WebsiteId: string;
    ClientType: string;
    ClientId: string;
    ClientName: string;
    StaffId: string;
    PlatForm: string;
    TransactionCurrency: string;
    TransactionCurrencyROE: string;
    Browser: string;
    POS: string;
    Domain: string;
    Agency: Agency;
    Agent_ROE: string;
    Gross_ROE: string;
}
declare class Stay {
    CheckIn: string;
    CheckOut: string;
    Nights: string;
    CountryName: string;
    CountryCode: string;
    CityName: string;
    CityCode: string;
    Nationality: string;
    Latitude: string;
    Longitude: string;
    JourneyType: string;
    NationalityName: string;
}
declare class Child {
    Age: string;
    ExtraBed: string;
}
declare class ChildAges {
    ChildAge?: string;
}
declare class Childs {
    Child?: Child[];
}
declare class Occupancy {
    NoAdults: string;
    NoChildren: string;
    ChildAges?: ChildAges;
    Childs?: Childs;
    Adult: any;
    Children: any;
}
declare class Room {
    Occupancy: Occupancy;
}
declare class RoomsDto {
    Room: Room[];
}
declare class Filters {
    HotelName: string;
    HotelCode: string;
    StarRating: string;
    TwoStep: string;
    StarRatingUI: string;
}
declare class SupplierCredentials {
    BrokerCode: string;
    BrokerId: string;
    SuppPrdId: string;
    SuppId: string;
    SearchAPIUrl: string;
    UserName: string;
    Password: string;
    BufferDays: string;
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
}
declare class Supplier {
    Code: string;
    CountryCode: string;
    CityCodes: string[];
    HotelCodes: string[];
    bookingInfo: any;
    Credentials: SupplierCredentials;
}
export declare class SearchCriteriaDto {
    Version: string;
    SearchTime: string;
    Type: string;
    Stay: Stay;
    Rooms: RoomsDto;
    Filters: Filters;
    Suppliers: string;
    Supplier: Supplier;
}
declare class Hotel {
    SearchCriteria: SearchCriteriaDto;
}
declare class Hotels {
    Master: Master;
    Hotel: Hotel;
}
export declare class HotelRequestDto {
    Hotels: Hotels;
}
export {};
