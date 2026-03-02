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
exports.HotelResponseDto = exports.HotelResponseSchema = void 0;
const swagger_1 = require("@nestjs/swagger");
class AdditionalInfo {
    refundable;
    facilities;
    mealType;
    prefered;
    payAtHotel;
    offers;
    mappingId;
}
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['y', 'n'] }),
    __metadata("design:type", String)
], AdditionalInfo.prototype, "refundable", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], AdditionalInfo.prototype, "facilities", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Object)
], AdditionalInfo.prototype, "mealType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['y', 'n'] }),
    __metadata("design:type", String)
], AdditionalInfo.prototype, "prefered", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['y', 'n'] }),
    __metadata("design:type", String)
], AdditionalInfo.prototype, "payAtHotel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: Object, nullable: true }),
    __metadata("design:type", Object)
], AdditionalInfo.prototype, "offers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AdditionalInfo.prototype, "mappingId", void 0);
class HotelInfo {
    description;
    rating;
    location;
    address;
    images;
    latitude;
    longitude;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelInfo.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelInfo.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelInfo.prototype, "location", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelInfo.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], HotelInfo.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelInfo.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelInfo.prototype, "longitude", void 0);
class CancellationPolicy {
    fromDate;
    toDate;
    supplierPrice;
    index;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CancellationPolicy.prototype, "fromDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CancellationPolicy.prototype, "toDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CancellationPolicy.prototype, "supplierPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], CancellationPolicy.prototype, "index", void 0);
class BookingInfo {
}
class Room {
    index;
    roomCodes;
    roomTypes;
    mealCode;
    mealType;
    supplierCurrency;
    supplierPrice;
    refundable;
    roomLeft;
    policies;
    bookingInfo;
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Room.prototype, "index", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], Room.prototype, "roomCodes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    __metadata("design:type", Array)
], Room.prototype, "roomTypes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Room.prototype, "mealCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Room.prototype, "mealType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Room.prototype, "supplierCurrency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Room.prototype, "supplierPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['y', 'n'] }),
    __metadata("design:type", String)
], Room.prototype, "refundable", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], Room.prototype, "roomLeft", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [CancellationPolicy] }),
    __metadata("design:type", Object)
], Room.prototype, "policies", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => BookingInfo }),
    __metadata("design:type", BookingInfo)
], Room.prototype, "bookingInfo", void 0);
class HotelResponseSchema {
    index;
    supplierCode;
    hotelCode;
    hotelName;
    countryCode;
    cityCode;
    additionalInfo;
    hotelInfo;
    rooms;
}
exports.HotelResponseSchema = HotelResponseSchema;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelResponseSchema.prototype, "index", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelResponseSchema.prototype, "supplierCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelResponseSchema.prototype, "hotelCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelResponseSchema.prototype, "hotelName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelResponseSchema.prototype, "countryCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HotelResponseSchema.prototype, "cityCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => AdditionalInfo }),
    __metadata("design:type", AdditionalInfo)
], HotelResponseSchema.prototype, "additionalInfo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => HotelInfo }),
    __metadata("design:type", HotelInfo)
], HotelResponseSchema.prototype, "hotelInfo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [Room] }),
    __metadata("design:type", Array)
], HotelResponseSchema.prototype, "rooms", void 0);
class HotelResponseDto {
    hotels;
}
exports.HotelResponseDto = HotelResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [HotelResponseSchema] }),
    __metadata("design:type", Object)
], HotelResponseDto.prototype, "hotels", void 0);
//# sourceMappingURL=hotel-response.dto.js.map