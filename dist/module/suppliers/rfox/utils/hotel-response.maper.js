"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data) {
    const validImages = (data.imageList || [])
        .map((item) => item.imageSource)
        .filter((imgSrc) => imgSrc && imgSrc.trim() !== '');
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
        description: data?.hotelBriefDesc || "",
        facilities: (data.facilityList || []).map((item) => item.facilityname),
        images: validImages.length > 0 ? [validImages[0]] : [],
    };
}
//# sourceMappingURL=hotel-response.maper.js.map