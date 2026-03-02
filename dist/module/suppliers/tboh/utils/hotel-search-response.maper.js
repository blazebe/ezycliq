"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponse = void 0;
const mapToCommonResponse = (hotelList, supplierConfig, hotelStaticData, countryCode, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach((item) => {
            staticHotelMap.set(item.hotelCode?.toString(), item);
        });
        const mappedData = hotelList?.filter((hotel) => hotel?.HotelCode && staticHotelMap.has(hotel?.HotelCode?.toString()))
            ?.map((hotel, index) => {
            const hotelCode = hotel?.HotelCode?.toString();
            const hotelStaticData = staticHotelMap.get(hotelCode);
            if (!hotelStaticData) {
                loggerService.log(`Hotel Static Data not found for this Hotel Code : ${hotelCode}`);
                return null;
            }
            const rooms = hotel?.Rooms || [];
            const roomObject = getCheapestRoomObject(rooms);
            return {
                index: `${supplierConfig?.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig?.BrokerCode,
                hotelCode,
                hotelName: hotelStaticData?.hotelName,
                countryCode,
                cityCode: hotelStaticData?.cityCode,
                additionalInfo: {
                    refundable: hotel?.Rooms?.some(obj => obj?.IsRefundable === true) ? "y" : "n",
                    facilities: hotelStaticData?.facilities,
                    mealType: [...new Set(hotel?.Rooms?.map(roomObj => getMealCode(roomObj?.MealType)))],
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
                    images: hotelStaticData?.images,
                    latitude: hotelStaticData?.latitude,
                    longitude: hotelStaticData?.longitude,
                },
                rooms: [
                    {
                        index: `1_1`,
                        roomCodes: roomObject?.Name,
                        roomTypes: roomObject?.Name,
                        mealCode: getMealCode(roomObject?.MealType),
                        mealType: getMealType(roomObject?.MealType),
                        supplierCurrency: hotel?.Currency,
                        supplierPrice: roomObject?.TotalFare?.toString(),
                        refundable: roomObject?.IsRefundable ? "y" : "n",
                        roomLeft: "",
                        policies: [],
                        bookingInfo: {
                            errata: "",
                            BookingCode: roomObject?.BookingCode,
                        },
                    },
                ],
            };
        })
            ?.filter(Boolean) || null;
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
        return [];
    return (rooms.reduce((prev, curr) => {
        const p = parseFloat(prev?.TotalFare);
        const c = parseFloat(curr?.TotalFare);
        return c < p ? curr : prev;
    }, rooms[0]) || rooms[0]);
};
function getMealType(name) {
    switch (name) {
        case "All_Inclusive_All_Meal":
            return "All Inclusive All Meal";
        case "Full_Board":
            return "Full Board";
        case "Half_Board":
            return "Half Board";
        case "Room_Only":
            return "Room Only";
        case "BreakFast":
            return "Breakfast";
        case "Breakfast_For_1":
            return "Breakfast For 1";
        case "BreakFast_Lunch":
            return "BreakFast Lunch";
        case "Breakfast_For_2":
            return "Breakfast For 2";
        default:
            return name;
    }
}
function getMealCode(name) {
    switch (name) {
        case "All_Inclusive_All_Meal":
            return "AI";
        case "Full_Board":
            return "FB";
        case "Half_Board":
            return "HB";
        case "Room_Only":
            return "RO";
        case "BreakFast":
            return "BB";
        case "Breakfast_For_1":
            return "BB";
        case "BreakFast_Lunch":
            return "HB";
        case "Breakfast_For_2":
            return "BB";
        case "Dinner":
            return "HB";
        case "Lunch":
            return "HB";
        default:
            return "OT";
    }
}
//# sourceMappingURL=hotel-search-response.maper.js.map