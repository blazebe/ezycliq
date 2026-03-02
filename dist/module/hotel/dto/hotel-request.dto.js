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
exports.HotelRequestDto = exports.SearchCriteriaDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class Agency {
    Currency;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Agency.prototype, "Currency", void 0);
class Master {
    SessionId;
    SearchId;
    CompanyCode;
    CompanyCurrency;
    Channel;
    CultureCode;
    IPAddress;
    WebsiteId;
    ClientType;
    ClientId;
    ClientName;
    StaffId;
    PlatForm;
    TransactionCurrency;
    TransactionCurrencyROE;
    Browser;
    POS;
    Domain;
    Agency;
    Agent_ROE;
    Gross_ROE;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "SessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "SearchId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "CompanyCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "CompanyCurrency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "Channel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "CultureCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "IPAddress", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "WebsiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "ClientType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "ClientId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "ClientName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "StaffId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "PlatForm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "TransactionCurrency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "TransactionCurrencyROE", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "Browser", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "POS", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "Domain", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Agency }),
    (0, class_transformer_1.Type)(() => Agency),
    __metadata("design:type", Agency)
], Master.prototype, "Agency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "Agent_ROE", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Master.prototype, "Gross_ROE", void 0);
class Stay {
    CheckIn;
    CheckOut;
    Nights;
    CountryName;
    CountryCode;
    CityName;
    CityCode;
    Nationality;
    Latitude;
    Longitude;
    JourneyType;
    NationalityName;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "CheckIn", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "CheckOut", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "Nights", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "CountryName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "CountryCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "CityName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "CityCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "Nationality", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "Latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "Longitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "JourneyType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Stay.prototype, "NationalityName", void 0);
class ChildAge {
    ChildAge;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ChildAge.prototype, "ChildAge", void 0);
class Child {
    Age;
    ExtraBed;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Child.prototype, "Age", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Child.prototype, "ExtraBed", void 0);
class ChildAges {
    ChildAge;
}
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ChildAges.prototype, "ChildAge", void 0);
class Childs {
    Child;
}
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: () => [Child] }),
    (0, class_transformer_1.Transform)(({ value }) => (Array.isArray(value) ? value : value ? [value] : [])),
    (0, class_transformer_1.Type)(() => Child),
    __metadata("design:type", Array)
], Childs.prototype, "Child", void 0);
class Occupancy {
    NoAdults;
    NoChildren;
    ChildAges;
    Childs;
    Adult;
    Children;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Occupancy.prototype, "NoAdults", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Occupancy.prototype, "NoChildren", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: () => ChildAges }),
    (0, class_transformer_1.Type)(() => ChildAges),
    __metadata("design:type", ChildAges)
], Occupancy.prototype, "ChildAges", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: () => Childs }),
    (0, class_transformer_1.Type)(() => Childs),
    __metadata("design:type", Childs)
], Occupancy.prototype, "Childs", void 0);
class Room {
    Occupancy;
}
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Occupancy }),
    (0, class_transformer_1.Type)(() => Occupancy),
    __metadata("design:type", Occupancy)
], Room.prototype, "Occupancy", void 0);
class RoomsDto {
    Room;
}
__decorate([
    (0, swagger_1.ApiProperty)({
        type: () => Room,
        isArray: true,
        description: 'Array of Room objects or single Room object'
    }),
    (0, class_transformer_1.Transform)(({ value }) => (Array.isArray(value) ? value : value ? [value] : [])),
    (0, class_transformer_1.Type)(() => Room),
    __metadata("design:type", Array)
], RoomsDto.prototype, "Room", void 0);
class Filters {
    HotelName;
    HotelCode;
    StarRating;
    TwoStep;
    StarRatingUI;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Filters.prototype, "HotelName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Filters.prototype, "HotelCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Filters.prototype, "StarRating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Filters.prototype, "TwoStep", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Filters.prototype, "StarRatingUI", void 0);
class SupplierCredentials {
    BrokerCode;
    BrokerId;
    SuppPrdId;
    SuppId;
    SearchAPIUrl;
    UserName;
    Password;
    BufferDays;
    SearchURL;
    ReviewURL;
    BookURL;
    CancelURL;
    PrebookURL;
    BookingDetailURL;
    GetHotelsURL;
    GetHotelDetailsURL;
    GetHotelCodesURL;
    NightlyPrice;
    Email;
    Phone;
    Currency;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "BrokerCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "BrokerId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "SuppPrdId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "SuppId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "SearchAPIUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "UserName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "Password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "BufferDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "SearchURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "ReviewURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "BookURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "CancelURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "PrebookURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "BookingDetailURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "GetHotelsURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "GetHotelDetailsURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "GetHotelCodesURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "NightlyPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "Email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "Phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SupplierCredentials.prototype, "Currency", void 0);
class Supplier {
    Code;
    CountryCode;
    CityCodes;
    HotelCodes;
    bookingInfo;
    Credentials;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Supplier.prototype, "Code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Supplier.prototype, "CountryCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], Supplier.prototype, "CityCodes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], Supplier.prototype, "HotelCodes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Object)
], Supplier.prototype, "bookingInfo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => SupplierCredentials }),
    (0, class_transformer_1.Type)(() => SupplierCredentials),
    __metadata("design:type", SupplierCredentials)
], Supplier.prototype, "Credentials", void 0);
class SearchCriteriaDto {
    Version;
    SearchTime;
    Type;
    Stay;
    Rooms;
    Filters;
    Suppliers;
    Supplier;
}
exports.SearchCriteriaDto = SearchCriteriaDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SearchCriteriaDto.prototype, "Version", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SearchCriteriaDto.prototype, "SearchTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SearchCriteriaDto.prototype, "Type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Stay }),
    (0, class_transformer_1.Type)(() => Stay),
    __metadata("design:type", Stay)
], SearchCriteriaDto.prototype, "Stay", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => RoomsDto }),
    (0, class_transformer_1.Type)(() => RoomsDto),
    __metadata("design:type", RoomsDto)
], SearchCriteriaDto.prototype, "Rooms", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Filters }),
    (0, class_transformer_1.Type)(() => Filters),
    __metadata("design:type", Filters)
], SearchCriteriaDto.prototype, "Filters", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SearchCriteriaDto.prototype, "Suppliers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Supplier }),
    (0, class_transformer_1.Type)(() => Supplier),
    __metadata("design:type", Supplier)
], SearchCriteriaDto.prototype, "Supplier", void 0);
class Hotel {
    SearchCriteria;
}
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => SearchCriteriaDto }),
    (0, class_transformer_1.Type)(() => SearchCriteriaDto),
    __metadata("design:type", SearchCriteriaDto)
], Hotel.prototype, "SearchCriteria", void 0);
class Hotels {
    Master;
    Hotel;
}
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Master }),
    (0, class_transformer_1.Type)(() => Master),
    __metadata("design:type", Master)
], Hotels.prototype, "Master", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Hotel }),
    (0, class_transformer_1.Type)(() => Hotel),
    __metadata("design:type", Hotel)
], Hotels.prototype, "Hotel", void 0);
class HotelRequestDto {
    Hotels;
}
exports.HotelRequestDto = HotelRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Hotels }),
    (0, class_transformer_1.Type)(() => Hotels),
    __metadata("design:type", Hotels)
], HotelRequestDto.prototype, "Hotels", void 0);
//# sourceMappingURL=hotel-request.dto.js.map