"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponseForReview = void 0;
exports.getCancellationPolicy = getCancellationPolicy;
const hotel_search_response_maper_1 = require("./hotel-search-response.maper");
const mapToCommonResponseForReview = (hotelList, supplierConfig, countryCode, loggerService) => {
    try {
        const mappedData = hotelList?.map((hotel, index) => {
            return {
                index: `${supplierConfig.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig.BrokerCode,
                hotelCode: hotel?.hotelCode?.toString(),
                hotelName: hotel?.name || "",
                countryCode,
                cityCode: hotel?.cityCode || "",
                additionalInfo: {
                    refundable: hotel?.rates?.some(rate => rate?.refundable === true) ? "y" : "n",
                    facilities: hotel?.amenities?.map(obj => obj?.afn),
                    mealType: [...new Set(hotel?.rates?.map((rate) => (0, hotel_search_response_maper_1.GetMealCode)(rate?.boardType)))],
                    prefered: "n",
                    payAtHotel: "n",
                    offers: null,
                    mappingId: "",
                },
                hotelInfo: {
                    description: hotel?.description || "",
                    rating: hotel?.rating?.toString() || "",
                    location: hotel?.cityName || "",
                    address: hotel?.address || "",
                    images: hotel?.images?.map(obj => obj?.imageUrl) || [],
                    latitude: hotel?.geoLocation?.lat || "",
                    longitude: hotel?.geoLocation?.long || "",
                },
                rooms: hotel?.rates?.map((rate, idx) => ({
                    index: `1_${idx + 1}`,
                    roomCodes: rate?.rates?.flatMap((r) => r?.room?.map((rm) => rm?.roomType)) ?? [],
                    roomTypes: rate?.rates?.flatMap((r) => r?.room?.map((rm) => rm?.name)) ?? [],
                    mealCode: (0, hotel_search_response_maper_1.GetMealCode)(rate?.boardType),
                    mealType: (0, hotel_search_response_maper_1.GetMealType)(rate?.boardType),
                    supplierCurrency: rate?.currency,
                    supplierPrice: (0, hotel_search_response_maper_1.formatPrice)(rate?.price),
                    refundable: rate?.refundable ? "y" : "n",
                    roomLeft: "",
                    policies: getCancellationPolicy(rate.rates, Number(supplierConfig.BufferDays)),
                    bookingInfo: {
                        errata: "",
                        rateGroupKey: rate?.rateGroupKey,
                        session_Id: hotel?.session_Id,
                    },
                })),
            };
        })
            .filter(Boolean);
        loggerService.log("Hotel Review Process Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponseForReview = mapToCommonResponseForReview;
function getCancellationPolicy(roomRates, bufferDays = 0) {
    if (!roomRates || !Array.isArray(roomRates)) {
        return [];
    }
    const formatDateUTC = (isoDate) => {
        const date = new Date(isoDate);
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    const subtractBufferDays = (isoDate, days) => {
        const date = new Date(isoDate);
        date.setUTCDate(date.getUTCDate() - days);
        return date;
    };
    const formatPrice = (price) => {
        return Number.isInteger(price) ? price.toFixed(2) : price.toString();
    };
    const cancellationList = roomRates.flatMap((roomRate, roomIndex) => (roomRate.cancellation?.details ?? []).map((detail) => {
        const isPercentage = detail.amountType === 'Percentage';
        const basePrice = roomRate?.priceBreakup?.totalRate;
        const supplierPrice = isPercentage
            ? (detail.value / 100) * basePrice
            : detail.value;
        return {
            rawFrom: detail.from,
            rawTo: detail.to,
            fromDate: detail.from,
            toDate: detail.to,
            supplierPrice,
            index: roomIndex + 1,
            sortDate: new Date(detail.from).getTime(),
        };
    }).filter(policy => policy.supplierPrice > 0));
    const groupedByIndex = new Map();
    for (const item of cancellationList) {
        if (!groupedByIndex.has(item.index)) {
            groupedByIndex.set(item.index, []);
        }
        groupedByIndex.get(item.index)?.push(item);
    }
    const adjustedList = [];
    for (const [index, policies] of groupedByIndex.entries()) {
        policies.sort((a, b) => a.sortDate - b.sortDate);
        const lastIdx = policies.length - 1;
        const adjustedPolicies = policies.map((policy, i) => {
            const adjustedFrom = subtractBufferDays(policy.rawFrom, bufferDays);
            const adjustedTo = i === lastIdx
                ? new Date(policy.rawTo)
                : subtractBufferDays(policy.rawTo, bufferDays);
            return {
                fromDate: formatDateUTC(adjustedFrom.toISOString()),
                toDate: formatDateUTC(adjustedTo.toISOString()),
                supplierPrice: formatPrice(policy.supplierPrice),
                index: policy.index?.toString(),
            };
        });
        adjustedList.push(...adjustedPolicies);
    }
    return adjustedList;
}
//# sourceMappingURL=hotel-review-response.mapper.js.map