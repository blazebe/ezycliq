"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelsResponse = mapToHotelsResponse;
function mapToHotelsResponse(data) {
    return {
        hotelCode: data?.propertyId || "",
        hotelName: data?.propertyName || "",
        address: data?.propertyAddress
            ? [...(data.propertyAddress?.lines || []), data.propertyAddress?.city]
                .filter(Boolean)
                .join(", ")
            : "",
        cityCode: data?.propertyAddress?.city || "",
        starRating: data?.starRating || "",
        cityName: data?.propertyAddress?.city || "",
        latitude: data?.latitude?.toString() || "",
        longitude: data?.longitude?.toString() || "",
        description: data?.hotelBriefDesc || "",
        facilities: (data?.propertyFacilities || []).map((item) => (item.name)),
        images: (() => {
            const mainImageObj = data?.propertyImages?.find((img) => img.isMain === true);
            return mainImageObj
                ? [
                    mainImageObj?.entries?.find((entry) => entry.imageType === "SMALL")
                        ?.url,
                ].filter(Boolean)
                : [];
        })(),
    };
}
//# sourceMappingURL=get-hotels-response.maper.js.map