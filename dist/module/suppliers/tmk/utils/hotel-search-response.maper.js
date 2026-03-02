"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatPrice = exports.mapToCommonResponseForSearch = void 0;
exports.GetMealType = GetMealType;
exports.GetMealCode = GetMealCode;
const mapToCommonResponseForSearch = (hotelList, supplierConfig, hotelStaticData, countryCode, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach((item) => {
            staticHotelMap.set(item?.hotelCode?.toString(), item);
        });
        const mappedData = hotelList?.map((hotel, index) => {
            const hotelCode = hotel?.hotelCode?.toString();
            const hotelStaticData = staticHotelMap.get(hotelCode);
            if (!hotelStaticData) {
                loggerService.warn(`Hotel Static Data not found for this Hotel Code : ${hotelCode}`);
            }
            const ratesObject = getCheapestRoomObject(hotel?.rates);
            return {
                index: `${supplierConfig.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig.BrokerCode,
                hotelCode,
                hotelName: hotel?.hotelName,
                countryCode,
                cityCode: hotelStaticData?.cityCode || "",
                additionalInfo: {
                    refundable: hotel?.rates?.some(rate => rate?.refundable === true) ? "y" : "n",
                    facilities: hotelStaticData?.facilities || [],
                    mealType: [...new Set(hotel?.rates?.map((rate) => GetMealCode(rate?.boardType)))],
                    prefered: "n",
                    payAtHotel: "n",
                    offers: null,
                    mappingId: "",
                },
                hotelInfo: {
                    description: hotelStaticData?.description || "",
                    rating: hotel?.rating?.toString(),
                    location: hotel?.cityName,
                    address: hotel?.address,
                    images: [hotel?.thumbnail],
                    latitude: hotel?.geoLocation?.lat,
                    longitude: hotel?.geoLocation?.long,
                },
                rooms: [
                    {
                        index: `1_1`,
                        roomCodes: ratesObject?.rates?.flatMap((rate) => rate?.room?.map((r) => r?.roomType)) ?? [],
                        roomTypes: ratesObject?.rates?.flatMap((rate) => rate?.room?.map((r) => r?.name)) ?? [],
                        mealCode: GetMealCode(ratesObject?.boardType),
                        mealType: GetMealType(ratesObject?.boardType),
                        supplierCurrency: ratesObject?.currency,
                        supplierPrice: (0, exports.formatPrice)(ratesObject?.price),
                        refundable: ratesObject?.refundable ? "y" : "n",
                        roomLeft: "",
                        policies: null,
                        bookingInfo: {
                            errata: "",
                            session_Id: hotel?.session_Id,
                        },
                    },
                ],
            };
        }).filter(Boolean);
        loggerService.log("Hotel Availability Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error occurred in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponseForSearch = mapToCommonResponseForSearch;
const getCheapestRoomObject = (rates) => {
    if (!Array.isArray(rates) || !rates?.length)
        return [];
    return (rates.reduce((prev, curr) => {
        const p = parseFloat(prev?.price);
        const c = parseFloat(curr?.price);
        return c < p ? curr : prev;
    }, rates[0]) || rates[0]);
};
function GetMealType(name) {
    const actualName = name;
    switch (name?.toLowerCase()) {
        case "full board":
            return "Full Board";
        case "half board":
            return "Half Board";
        case "room only":
            return "Room Only";
        case "breakfast":
            return "Breakfast";
        case "bed and breakfast":
            return "Bed and Breakfast";
        case "breakfast for 1":
            return "Breakfast For 1";
        case "breakfast lunch":
            return "BreakFast Lunch";
        case "breakfast for 2":
            return "Breakfast For 2";
        case "lunch":
            return "Lunch";
        case "dinner":
            return "Dinner";
        default:
            return actualName;
    }
}
function GetMealCode(name) {
    if (!name)
        return "OT";
    switch (name.toLowerCase()) {
        case "full board":
            return "FB";
        case "half board":
            return "HB";
        case "room only":
            return "RO";
        case "breakfast":
        case "bed and breakfast":
        case "breakfast for 1":
        case "breakfast for 2":
            return "BB";
        case "breakfast lunch":
        case "dinner":
        case "lunch":
            return "HB";
        default:
            return "OT";
    }
}
const formatPrice = (price) => {
    if (Number.isInteger(price)) {
        return price.toFixed(2);
    }
    return price.toString();
};
exports.formatPrice = formatPrice;
//# sourceMappingURL=hotel-search-response.maper.js.map