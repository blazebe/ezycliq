"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponse = void 0;
const mapToCommonResponse = (hotelList, supplierConfig, hotelStaticData, countryCode, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach(item => {
            staticHotelMap.set(item?.hotelCode?.toString(), item);
        });
        const mappedData = hotelList?.filter(hotel => hotel?.propertyId && staticHotelMap.has(hotel.propertyId))
            ?.map((hotel, index) => {
            const hotelCode = hotel?.propertyId?.toString();
            const hotelStatic = staticHotelMap.get(hotelCode);
            if (!hotelStatic) {
                loggerService.log(`Hotel Static data not found for hotelCode: ${hotelCode}`);
                return null;
            }
            return {
                index: `${supplierConfig?.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig?.BrokerCode,
                hotelCode,
                hotelName: hotelStatic?.hotelName,
                countryCode,
                cityCode: hotelStatic?.cityCode,
                additionalInfo: {
                    refundable: hotel?.isRefundable ? 'y' : 'n',
                    facilities: hotelStatic?.facilities || [],
                    mealType: [...new Set([GetMealCode(hotel?.mealType)])],
                    prefered: 'n',
                    payAtHotel: 'n',
                    offers: null,
                    mappingId: '',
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
                rooms: [
                    {
                        index: `1_1`,
                        roomCodes: [hotel?.roomId],
                        roomTypes: [hotel?.roomName],
                        mealCode: GetMealCode(hotel?.mealType),
                        mealType: GetMealName(hotel?.mealType),
                        supplierCurrency: hotel?.totalRates?.displayCurrency,
                        supplierPrice: hotel?.totalRates?.displaySellAmount?.toString(),
                        refundable: hotel?.isRefundable ? 'y' : 'n',
                        roomLeft: '',
                        policies: mapPolicies(hotel?.cancellationPolicy?.policies, hotel?.checkInPolicy?.checkInDate, Number(supplierConfig?.BufferDays)),
                        bookingInfo: {
                            errata: '',
                            rateKey: hotel?.rateKey,
                            roomId: hotel?.roomId,
                        },
                    },
                ],
            };
        }).filter(Boolean);
        if (!mappedData?.length) {
            loggerService.warn("No hotels were returned. This may be due to discrepancies between the supplier's hotel response and our static hotel data.");
        }
        loggerService.log("Hotel Availability Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error building common response: ${error.message || error}`);
        return null;
    }
};
exports.mapToCommonResponse = mapToCommonResponse;
function mapPolicies(policies, checkInDate, buffer) {
    const subtractDays = (date, days) => {
        const d = new Date(date);
        d.setDate(d.getDate() - days);
        return d.toISOString().split('T')[0];
    };
    const checkIn = new Date(checkInDate);
    return policies.map((policy, index) => {
        const startDate = new Date(policy.startCancelDateTime);
        const endDate = new Date(policy.endCancelDateTime);
        const mappedEndDate = (index === policies.length - 1)
            ? checkIn.toISOString().split('T')[0]
            : subtractDays(endDate, buffer);
        return {
            fromDate: subtractDays(startDate, buffer),
            toDate: mappedEndDate,
            supplierPrice: policy.cancellationCharge.amount
        };
    });
}
function GetMealName(name) {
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
//# sourceMappingURL=hotel-search-response.maper.js.map