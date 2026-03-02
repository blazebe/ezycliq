"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data, isSingleImage = false) {
    let images = [];
    if (data.image) {
        if (Array.isArray(data.image)) {
            const validImages = data.image.filter((img) => img && img.trim() !== '');
            images = isSingleImage
                ? validImages.length > 0 ? [validImages[0]] : []
                : validImages;
        }
        else if (typeof data.image === 'string' && data.image.trim() !== '') {
            images = [data.image.trim()];
        }
    }
    return {
        hotelCode: data?.hotel_id || "",
        hotelName: data?.hotel_name || "",
        address: data?.address || "",
        cityCode: data?.destination_code || "",
        starRating: data?.star_rating || "",
        cityName: data?.city_name || "",
        latitude: data?.latitude?.toString() || "",
        longitude: data?.longitude?.toString() || "",
        description: "",
        facilities: data?.facilities || [],
        images: images
    };
}
//# sourceMappingURL=hotel-response.maper.js.map