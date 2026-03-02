"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelDetailResponse = mapToHotelDetailResponse;
function mapToHotelDetailResponse(data) {
    return {
        hotelCode: data?.pkHotel || "",
        hotelName: data?.hotelName || "",
        cityCode: data?.pkCity || "",
        address: data?.address1 || "",
        starRating: data?.hotelRatingId || "",
        cityName: data?.cityName || "",
        latitude: data?.latitude || "",
        longitude: data?.longitude || "",
        imageURL: data?.thumbnailPicture || "",
        description: data?.hdFullDescription || "",
        facilities: (data?.facilityList || []).map((item) => (item.facilityname)),
        images: (data?.imageList || []).map((item) => (item.imageSource)),
    };
}
//# sourceMappingURL=hotel-detail-response.maper.js.map