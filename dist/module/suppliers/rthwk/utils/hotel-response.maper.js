"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data, imageSize, isSingleImage = false) {
    let images = [];
    if (Array.isArray(data.images)) {
        const validImages = data.images
            .filter((url) => url && url.trim() !== '')
            .map((url) => url.replace('{size}', imageSize));
        images = isSingleImage
            ? (validImages.length > 0 ? [validImages[0]] : [])
            : validImages;
    }
    const response = {
        hotelCode: data?.id || "",
        hotelName: data?.name || "",
        address: data?.address || "",
        cityCode: data?.region?.id?.toString() || "",
        starRating: data?.star_rating?.toString() || "",
        cityName: data?.region?.name || "",
        latitude: data?.latitude?.toString() || "",
        longitude: data?.longitude?.toString() || "",
        description: Array.isArray(data.description_struct)
            ? data.description_struct.flatMap((section) => section.paragraphs || []).join(",")
            : "",
        facilities: (data.amenity_groups || []).flatMap((item) => item.amenities),
        images,
        pinCode: data?.postal_code ?? "",
    };
    if (data?.metapolicy_struct !== undefined) {
        response.metaPolicy = data.metapolicy_struct;
    }
    if (data.metapolicy_extra_info !== undefined) {
        response.metaPolicyExtraInfo = data.metapolicy_extra_info;
    }
    return response;
}
//# sourceMappingURL=hotel-response.maper.js.map