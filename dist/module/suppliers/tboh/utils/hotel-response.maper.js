"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data, isSingleImage = false) {
    const validImages = (data.Images || [])
        .filter((img) => img && img.trim() !== '');
    return {
        hotelCode: data?.HotelCode || "",
        hotelName: data?.HotelName || "",
        address: data?.Address || "",
        cityCode: data?.CityId || "",
        starRating: data?.HotelRating?.toString() || "",
        cityName: data?.CityName || "",
        latitude: data?.Map?.split("|")[0]?.toString() || "",
        longitude: data?.Map?.split("|")[1]?.toString() || "",
        description: data?.Description || "",
        facilities: data?.HotelFacilities || [],
        images: isSingleImage
            ? validImages.length > 0 ? [validImages[0]] : []
            : validImages,
        pinCode: data?.PinCode || "",
    };
}
//# sourceMappingURL=hotel-response.maper.js.map