"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponseForBookingDetail = void 0;
const hotel_search_response_maper_1 = require("./hotel-search-response.maper");
const mapToCommonResponseForBookingDetail = (supplierResponse, supplierConfig, hotelStaticData, searchCriteria, loggerService) => {
    try {
        const roomList = Array.isArray(searchCriteria.Rooms.Room)
            ? searchCriteria.Rooms.Room
            : [searchCriteria.Rooms.Room];
        let totalAdults = 0;
        let totalChildren = 0;
        roomList.forEach(room => {
            totalAdults += Number(room.Occupancy.NoAdults || "0");
            totalChildren += Number(room.Occupancy.NoChildren || "0");
        });
        const mappedData = [
            {
                index: `${supplierConfig.SuppId}_1_${Date.now()}`,
                supplierCode: supplierConfig.BrokerCode,
                hotelCode: hotelStaticData?.hotelCode,
                hotelName: hotelStaticData?.hotelName,
                countryCode: searchCriteria?.Supplier?.CountryCode,
                cityCode: hotelStaticData?.cityCode,
                additionalInfo: {
                    refundable: "n",
                    facilities: hotelStaticData?.facilities || [],
                    mealType: [...new Set(supplierResponse?.room_list?.map((room) => (0, hotel_search_response_maper_1.GetMealCode)(room?.meal_plan)))],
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
                        roomCodes: supplierResponse?.room_list?.map((room, idx) => room?.room_name),
                        roomTypes: supplierResponse?.room_list?.map((room, idx) => room?.room_name),
                        mealCode: "",
                        mealType: "",
                        supplierCurrency: supplierResponse?.currency,
                        supplierPrice: (0, hotel_search_response_maper_1.formatPrice)(supplierResponse?.total_amount),
                        refundable: "n",
                        roomLeft: "",
                        policies: null,
                        bookingInfo: {
                            errata: "",
                            session_Id: searchCriteria?.Supplier?.bookingInfo?.session_Id,
                            bookingNumber: supplierResponse?.booking_id,
                            trip_id: supplierResponse?.trip_id,
                            checkInDate: supplierResponse?.checkin_date,
                            checkOutDate: supplierResponse?.checkout_date,
                            countryName: supplierResponse?.country_name,
                            cityName: supplierResponse?.city_name,
                            leadPassenger: supplierResponse?.lead_guest,
                            supplierStatus: GetSupplierStatus(supplierResponse?.status_id),
                            bookStatus: GetBookStatus(supplierResponse?.status_id),
                            totalRooms: roomList?.length?.toString(),
                            totalAdults: totalAdults?.toString(),
                            totalChildren: totalChildren?.toString(),
                        },
                    }
                ]
            }
        ];
        if (!mappedData || !mappedData?.length) {
            loggerService.warn(`Error in converting common response for get booking detail.`);
        }
        loggerService.log("Get Hotel Booking Detail Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponseForBookingDetail = mapToCommonResponseForBookingDetail;
function GetBookStatus(code) {
    switch (code) {
        case 3:
        case 0:
            return "HK";
            break;
        case 4:
            return "CL";
            break;
        case 6:
        case 2:
            return "RQ";
            break;
        default:
            return "OT";
            break;
    }
}
function GetSupplierStatus(code) {
    switch (code) {
        case 3:
            return "HK";
            break;
        case 4:
            return "CL";
            break;
        case 0:
            return "PC";
            break;
        case 6:
        case 2:
            return "RQ";
            break;
        default:
            return "OT";
            break;
    }
}
function getCancellationPolicy(roomList, bufferDays = 0) {
    if (!roomList || !Array.isArray(roomList)) {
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
    const cancellationList = roomList.flatMap((roomRate, roomIndex) => (roomRate.agent_cancellation_policy_json ?? []).map((detail) => {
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
//# sourceMappingURL=hotel-booking-detail-response.maper.js.map