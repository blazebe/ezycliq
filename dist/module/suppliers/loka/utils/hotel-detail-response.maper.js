"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelDetailResponse = mapToHotelDetailResponse;
function mapToHotelDetailResponse(data) {
    return {
        hotelCode: data?.propertyId || "",
        hotelName: data?.propertyName || "",
        address: data?.propertyAddress || ""
            ? [...(data.propertyAddress.lines || []), data.propertyAddress.city]
                .filter(Boolean)
                .join(", ")
            : "",
        cityCode: data?.propertyAddress?.city || "",
        starRating: data?.starRating || "",
        cityName: data?.propertyAddress?.city || "",
        latitude: data?.latitude?.toString() || "",
        longitude: data?.longitude?.toString() || "",
        description: "",
        facilities: (data.propertyFacilities || []).map((item) => item.name),
        images: (() => {
            if (!data?.propertyImages)
                return [];
            return data.propertyImages
                .flatMap((img) => (img.entries || [])
                .filter((entry) => entry.imageType === "LARGE")
                .map((entry) => entry.url))
                .filter(Boolean);
        })(),
    };
}
//# sourceMappingURL=hotel-detail-response.maper.js.map