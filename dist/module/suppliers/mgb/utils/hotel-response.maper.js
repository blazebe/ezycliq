"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToHotelResponse = mapToHotelResponse;
function mapToHotelResponse(data, isSingleImage = false) {
    let images = [];
    if (Array.isArray(data.photo?.image)) {
        const allImages = data.photo.image
            .filter((img) => img?.url && img.url.trim() !== '')
            .map((img) => img.url.trim());
        if (isSingleImage) {
            const mainImage = data.photo.image.find((img) => img.isMain && img.url?.trim() !== '');
            const selectedUrl = mainImage
                ? mainImage.url.trim()
                : allImages.length > 0
                    ? allImages[0]
                    : "";
            images = selectedUrl ? [selectedUrl] : [];
        }
        else {
            images = allImages;
        }
    }
    return {
        hotelCode: data?.hotelCode,
        hotelName: data?.name,
        address: `${data?.address?.address1} ${data?.address?.address2}`?.trim(),
        cityCode: data?.address?.cityCode || '',
        countryCode: data?.address?.countryCode || '',
        starRating: data?.rating?.toString() || '',
        cityName: data?.address?.cityName || '',
        latitude: data?.geoLocation?.latitude?.toString() || '',
        longitude: data?.geoLocation?.longitude?.toString() || '',
        description: isSingleImage && data?.shortDescription && data?.shortDescription?.content
            ? data?.shortDescription?.content
            : data?.longDescription && data?.longDescription?.content
                ? data?.longDescription?.content
                : "",
        facilities: data?.facilities.flatMap(obj => obj.facilityGroup)?.map(obj => obj.name) || [],
        images,
    };
}
//# sourceMappingURL=hotel-response.maper.js.map