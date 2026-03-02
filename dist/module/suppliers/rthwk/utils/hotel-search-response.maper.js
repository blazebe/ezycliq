"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponse = void 0;
const mapToCommonResponse = (hotelList, supplierConfig, hotelStaticData, searchCriteria, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach((item) => {
            staticHotelMap.set(item.hotelCode, item);
        });
        const mappedData = hotelList?.filter((hotel) => hotel?.id && staticHotelMap.has(hotel?.id))
            ?.map((hotel, index) => {
            const hotelCode = hotel?.id;
            const hotelStaticData = staticHotelMap.get(hotelCode);
            if (!hotelStaticData) {
                loggerService.log(`Hotel Static Data not found for this Hotel Code : ${hotelCode}`);
                return null;
            }
            const roomObject = getCheapestRoomObject(hotel?.rates);
            return {
                index: `${supplierConfig.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig.BrokerCode,
                hotelCode,
                hotelName: hotelStaticData.hotelName,
                countryCode: searchCriteria?.Supplier?.CountryCode,
                cityCode: hotelStaticData.cityCode,
                additionalInfo: {
                    refundable: isRefundable(roomObject?.paymentType) ? "y" : "n",
                    facilities: hotelStaticData.facilities || [],
                    mealType: [...new Set(hotel?.rates?.map(ratesObj => GetMealCode(ratesObj?.meal)))],
                    prefered: "n",
                    payAtHotel: "n",
                    offers: null,
                    mappingId: "",
                },
                hotelInfo: {
                    description: hotelStaticData?.description,
                    rating: hotelStaticData?.starRating,
                    location: hotelStaticData?.cityName,
                    address: hotelStaticData?.address,
                    images: hotelStaticData?.images || [],
                    latitude: hotelStaticData?.latitude?.toString(),
                    longitude: hotelStaticData?.longitude?.toString(),
                    pinCode: hotelStaticData?.pinCode,
                },
                rooms: [
                    {
                        index: `1_1`,
                        roomCodes: [roomObject?.room?.room_name],
                        roomTypes: [roomObject?.room?.room_name],
                        mealCode: GetMealCode(roomObject?.room?.meal),
                        mealType: !roomObject?.room?.meal ||
                            roomObject?.room?.meal?.toLowerCase() === "nomeal"
                            ? "Room Only"
                            : roomObject?.room?.meal,
                        supplierCurrency: roomObject?.paymentType?.currency_code,
                        supplierPrice: roomObject?.paymentType?.amount,
                        refundable: isRefundable(roomObject?.paymentType) ? "y" : "n",
                        roomLeft: "",
                        policies: mapPolicies(roomObject?.paymentType?.cancellation_penalties?.policies, searchCriteria?.Stay?.CheckIn, Number(supplierConfig.BufferDays)),
                        bookingInfo: {
                            errata: "",
                            match_hash: roomObject?.room?.match_hash,
                            search_hash: roomObject?.room?.search_hash,
                        },
                    },
                ],
            };
        })?.filter(Boolean);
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
const getCheapestRoomObject = (rooms) => {
    if (!Array.isArray(rooms) || !rooms.length)
        return null;
    let cheapest = null;
    rooms.forEach((room) => {
        const paymentTypes = room.payment_options?.payment_types || [];
        paymentTypes.forEach((type) => {
            const amount = parseFloat(type.amount);
            if (type.amount &&
                (!cheapest || amount < parseFloat(cheapest.paymentType.amount))) {
                cheapest = { room, paymentType: type };
            }
        });
    });
    return cheapest;
};
const isRefundable = (paymentType) => {
    const freeCancellationDateStr = paymentType?.cancellation_penalties?.free_cancellation_before;
    if (!freeCancellationDateStr)
        return false;
    const freeCancellationDate = new Date(freeCancellationDateStr);
    const today = new Date();
    return freeCancellationDate.getTime() > today.getTime();
};
function GetMealCode(name) {
    switch (name.toLowerCase()) {
        case "all-inclusive":
            return "AI";
        case "american-breakfast":
            return "BB";
        case "asian-breakfast":
            return "BB";
        case "breakfast":
        case "breakfast-buffet":
        case "breakfast-for-1":
        case "breakfast-for-2":
            return "BB";
        case "chinese-breakfast":
            return "BB";
        case "continental-breakfast":
            return "BB";
        case "dinner":
            return "HB";
        case "english-breakfast":
            return "BB";
        case "full-board":
            return "FB";
        case "half-board":
        case "half-board-dinner":
        case "half-board-lunch":
            return "HB";
        case "irish-breakfast":
            return "BB";
        case "israeli-breakfast":
            return "BB";
        case "japanese-breakfast":
            return "BB";
        case "lunch":
            return "HB";
        case "nomeal":
            return "RO";
        case "scandinavian-breakfast":
            return "BB";
        case "scottish-breakfast":
            return "BB";
        case "soft-all-inclusive":
            return "AI";
        case "some-meal":
            return "OT";
        case "super-all-inclusive":
            return "AI";
        case "ultra-all-inclusive":
            return "AI";
        default:
            return "OT";
    }
}
const mapPolicies = (policies, checkin, bufferDays = 0) => {
    const formatDate = (dateInput) => {
        const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
        if (isNaN(date.getTime()))
            return "";
        return date.toISOString().slice(0, 10);
    };
    const todayStr = formatDate(new Date());
    const checkinStr = formatDate(checkin);
    return policies.map((policy) => {
        let fromDate = policy.start_at ? formatDate(policy.start_at) : todayStr;
        let toDate = policy.end_at ? formatDate(policy.end_at) : checkinStr;
        if (bufferDays > 0) {
            if (policy.start_at) {
                const fromDateObj = new Date(fromDate);
                fromDateObj.setDate(fromDateObj.getDate() - bufferDays);
                fromDate = formatDate(fromDateObj);
            }
            if (policy.end_at) {
                const toDateObj = new Date(toDate);
                toDateObj.setDate(toDateObj.getDate() - bufferDays);
                toDate = formatDate(toDateObj);
            }
        }
        if (new Date(toDate) < new Date(fromDate)) {
            toDate = fromDate;
        }
        return {
            fromDate,
            toDate,
            supplierPrice: policy.amount_charge,
        };
    });
};
//# sourceMappingURL=hotel-search-response.maper.js.map