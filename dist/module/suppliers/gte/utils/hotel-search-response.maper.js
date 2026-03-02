"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponse = void 0;
const mapToCommonResponse = (hotelList, supplierConfig, hotelStaticData, countryCode, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach((item) => {
            staticHotelMap.set(item.hotelCode?.toString(), item);
        });
        const mappedData = hotelList?.filter(hotel => hotel?.hotel_code && staticHotelMap.has(hotel?.hotel_code?.toString()))
            ?.map((hotel, index) => {
            const hotelCode = hotel?.hotel_code?.toString();
            const hotelStatic = staticHotelMap.get(hotelCode);
            const roomGroups = hotel?.groupRooms || [];
            const roomGroup = getRoomGroup(roomGroups);
            const allRooms = Array.isArray(roomGroup?.rooms) ? roomGroup?.rooms : [roomGroup?.rooms].filter(Boolean);
            const groupPrice = roomGroup?.groupPrice?.amount;
            const isRefundable = roomGroup?.refundable ? "y" : "n";
            return {
                index: `${supplierConfig?.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig?.BrokerCode,
                hotelCode,
                hotelName: hotelStatic?.hotelName,
                countryCode,
                cityCode: hotelStatic?.cityCode,
                additionalInfo: {
                    refundable: hotel?.groupRooms?.some(obj => obj?.refundable === true) ? "y" : "n",
                    facilities: hotelStatic?.facilities || [],
                    mealType: [
                        ...new Set(hotel?.groupRooms?.map((r) => r?.boardCode)),
                    ],
                    prefered: "n",
                    payAtHotel: "n",
                    offers: null,
                    mappingId: "",
                },
                hotelInfo: {
                    description: hotelStatic?.description,
                    rating: hotelStatic?.starRating,
                    location: hotelStatic?.cityName,
                    address: hotelStatic?.address,
                    images: hotelStatic?.images || [],
                    latitude: hotelStatic?.latitude,
                    longitude: hotelStatic?.longitude,
                },
                rooms: roomGroups?.map((room, i) => ({
                    index: `1_1`,
                    roomCodes: allRooms?.map((r) => r?.name),
                    roomTypes: allRooms?.map((r) => r?.name),
                    mealCode: roomGroup?.boardCode,
                    mealType: roomGroup?.boardName,
                    supplierCurrency: roomGroup?.groupPrice?.currency,
                    supplierPrice: parseFloat(groupPrice)?.toFixed(2),
                    refundable: isRefundable,
                    roomLeft: "",
                    policies: mapPolicies(room?.cancellationPolicyBreakdown, hotel?.checkin, supplierConfig?.BufferDays || "0"),
                    bookingInfo: {
                        errata: "",
                        group_id: room?.group_id,
                        id: allRooms?.map((r) => r?.id),
                    },
                })),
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
const mapPolicies = (policies, checkin, buffer) => {
    const formatDate = (date) => {
        if (isNaN(date.getTime()))
            return "";
        return date.toISOString().split("T")[0];
    };
    const safeCheckinDate = formatDate(new Date(checkin));
    const sorted = [...policies].sort((a, b) => new Date(a.datebefore).getTime() - new Date(b.datebefore).getTime());
    return sorted.map((policy, index) => {
        const originalFrom = new Date(policy.datebefore.split(" ")[0]);
        const fromDate = new Date(originalFrom);
        fromDate.setDate(fromDate.getDate() - parseInt(buffer));
        const from = formatDate(fromDate);
        let to;
        if (index + 1 < sorted.length) {
            const next = new Date(sorted[index + 1].datebefore.split(" ")[0]);
            next.setDate(next.getDate() - 1);
            to = next < fromDate ? from : formatDate(next);
        }
        else {
            to = safeCheckinDate;
        }
        return {
            fromDate: from,
            toDate: to,
            supplierPrice: policy.amount.toString(),
        };
    });
};
const getRoomGroup = (roomGroups) => {
    if (!Array.isArray(roomGroups) || !roomGroups.length)
        return [];
    return (roomGroups.reduce((prev, curr) => {
        const p = parseFloat(prev?.groupPrice?.amount);
        const c = parseFloat(curr?.groupPrice?.amount);
        return c < p ? curr : prev;
    }, roomGroups[0]) || roomGroups[0]);
};
//# sourceMappingURL=hotel-search-response.maper.js.map