"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data, isSingleImage = false) {
    const tbi = data?.tbi;
    const validImages = (data.img || [])
        .map((imgObj) => imgObj.iurl)
        .filter((url) => url && url.trim() !== '');
    const images = isSingleImage
        ? tbi
            ? [tbi]
            : validImages.length > 0
                ? [validImages[0]]
                : []
        : validImages;
    return {
        hotelCode: data?.hotel_id?.toString() || "",
        hotelName: data?.hotel_name || "",
        address: data?.address || "",
        cityCode: data.city_code?.toString() || "",
        starRating: data.star_rating?.toString() || "",
        cityName: data.city_name || "",
        latitude: data?.lat?.toString() || "",
        longitude: data?.long?.toString() || "",
        description: data?.description || "",
        facilities: data.ame?.map(obj => obj?.afn) || [],
        images,
    };
}
//# sourceMappingURL=hotel-response.maper.js.map