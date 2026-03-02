"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data, isSingleImage = false) {
    const allImages = !data.medias
        ? []
        : data.medias.map((imgObj) => imgObj.url?.trim()).filter((url) => !!url);
    const facilities = data?.allAmenities?.edges?.map((edge) => {
        const texts = edge?.node?.amenityData?.texts || [];
        return texts.find((t) => t.language === "en")?.text;
    }).filter(Boolean) || [];
    return {
        hotelCode: data?.hotelCode || "",
        hotelName: data?.hotelName || "",
        address: data?.location?.address || "",
        cityCode: data?.location?.closestDestination?.code || "",
        starRating: getStarRating(data?.categoryCode),
        cityName: data?.location?.city || "",
        latitude: data?.location?.coordinates?.latitude?.toString() || "",
        longitude: data?.location?.coordinates?.longitude?.toString() || "",
        description: data?.descriptions
            ?.find((desc) => desc?.type === "GENERAL")
            ?.texts?.find((text) => text?.language === "en")?.text || "",
        facilities,
        images: isSingleImage
            ? allImages.length > 0
                ? [allImages[0]]
                : []
            : allImages,
        pinCode: data?.location?.zipCode?.toString() || "",
    };
}
const getStarRating = (code) => {
    if (!code)
        return "0";
    const normalized = code.toString().trim();
    if (normalized.includes("#")) {
        return normalized.split("#")[1] || "0";
    }
    if (/^\d+\*$/.test(normalized)) {
        return String(parseInt(normalized));
    }
    if (!isNaN(Number(normalized))) {
        return String(Number(normalized));
    }
    if (/^\d+EST$/i.test(normalized)) {
        return String(parseInt(normalized));
    }
    if (/^\d+\s*Stars?$/i.test(normalized)) {
        return String(parseInt(normalized));
    }
    if (/^\*+$/.test(normalized)) {
        return String(normalized.length);
    }
    if (normalized === "Apartment") {
        return "A";
    }
    return "";
};
//# sourceMappingURL=hotel-response.maper.js.map