"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponse = void 0;
const mapToCommonResponse = (supplierResults, supplierConfig, hotelStaticData, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach((item) => {
            staticHotelMap.set(item.hotelCode?.toString(), item);
        });
        const mappedData = supplierResults?.hotels?.hotel?.filter(hotel => hotel?.code && staticHotelMap.has(hotel?.code))
            ?.map((hotel, index) => {
            const hotelCode = hotel?.code;
            const hotelStatic = staticHotelMap.get(hotelCode);
            const roomDetails = hotel?.roomDetails;
            const roomGroup = getRoomGroup(roomDetails);
            return {
                index: `${supplierConfig?.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig?.BrokerCode,
                hotelCode,
                hotelName: hotel?.name,
                countryCode: hotelStatic?.countryCode,
                cityCode: hotelStatic?.cityCode,
                additionalInfo: {
                    refundable: isHotelRefundable(roomDetails) ? "y" : "n",
                    facilities: hotelStatic?.facilities,
                    mealType: [...new Set(roomDetails?.map((r) => getMealCode(r?.mealPlan))),],
                    prefered: "n",
                    payAtHotel: "n",
                    offers: null,
                    mappingId: "",
                },
                hotelInfo: {
                    description: hotelStatic?.description,
                    rating: hotel?.rating || "",
                    location: hotelStatic?.cityName,
                    address: hotelStatic?.address,
                    images: hotelStatic?.images,
                    latitude: hotel?.latitude || "",
                    longitude: hotel?.longitude || "",
                },
                rooms: [{
                        index: `1_1`,
                        roomCodes: [roomGroup?.code],
                        roomTypes: [roomGroup?.name],
                        mealCode: getMealCode(roomGroup?.mealPlan),
                        mealType: roomGroup?.mealPlanName,
                        supplierCurrency: supplierResults?.currency,
                        supplierPrice: roomGroup?.netPrice?.toString(),
                        refundable: isHotelRefundable(roomGroup?.cancellationPolicies?.policy) ? "y" : "n",
                        roomLeft: "",
                        policies: null,
                        bookingInfo: {
                            errata: roomGroup?.messages?.message?.map(obj => obj?.[`content`])?.join(",") || "",
                            sessionID: supplierResults?.sessionID,
                        },
                    }],
            };
        })
            ?.filter(Boolean);
        if (!mappedData?.length) {
            loggerService.warn("No hotels were returned. This may be due to discrepancies between the supplier's hotel response and our static hotel data.");
        }
        loggerService.log("Hotel Availability Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error occurred in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponse = mapToCommonResponse;
function isHotelRefundable(data) {
    const checkPolicyRefundable = (policyArray) => {
        if (!Array.isArray(policyArray) || policyArray.length === 0)
            return false;
        const sortedPolicies = [...policyArray].sort((a, b) => new Date(a.fromDate).getTime() - new Date(b.fromDate).getTime());
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const firstPolicyDate = new Date(sortedPolicies[0].fromDate).getTime();
        return firstPolicyDate > today.getTime();
    };
    if (Array.isArray(data) && data.length && data[0].fromDate) {
        return checkPolicyRefundable(data);
    }
    if (Array.isArray(data) && data.length && data[0].cancellationPolicies) {
        return data.some((room) => {
            const policies = room.cancellationPolicies?.policy || [];
            return checkPolicyRefundable(policies);
        });
    }
    return false;
}
const getRoomGroup = (roomGroups) => {
    if (!Array.isArray(roomGroups) || !roomGroups.length)
        return [];
    return (roomGroups.reduce((prev, curr) => {
        const p = parseFloat(prev?.netPrice);
        const c = parseFloat(curr?.netPrice);
        return c < p ? curr : prev;
    }, roomGroups[0]) || roomGroups[0]);
};
const getMealCode = (code) => {
    switch (code?.toUpperCase()) {
        case "213":
        case "ZO":
        case "RO":
            return "RO";
        case "BDBF":
            return "BB";
        case "HB":
            return "HB";
        case "FB":
            return "FB";
        case "AI":
            return "AI";
    }
};
//# sourceMappingURL=hotel-search-response.maper.js.map