"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponseForCancelBooking = void 0;
const hotel_search_response_maper_1 = require("./hotel-search-response.maper");
const mapToCommonResponseForCancelBooking = (supplierResponse, supplierConfig, hotelStaticData, countryCode, loggerService) => {
    try {
        const mappedData = [
            {
                index: `${supplierConfig.SuppId}_1_${Date.now()}`,
                supplierCode: supplierConfig.BrokerCode,
                hotelCode: hotelStaticData?.hotelCode,
                hotelName: hotelStaticData?.hotelName,
                countryCode,
                cityCode: hotelStaticData?.cityCode,
                additionalInfo: {
                    refundable: supplierResponse?.charge?.amount > 0 ? "n" : "y",
                    facilities: hotelStaticData?.facilities || [],
                    mealType: [],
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
                rooms: [{
                        index: `1_1`,
                        roomCodes: [],
                        roomTypes: [],
                        mealCode: "",
                        mealType: "",
                        supplierCurrency: supplierResponse?.charge?.currency,
                        supplierPrice: (0, hotel_search_response_maper_1.formatPrice)(supplierResponse?.booking_price),
                        refundable: supplierResponse?.charge?.amount > 0 ? "n" : "y",
                        roomLeft: "",
                        policies: null,
                        bookingInfo: {
                            errata: "",
                            booking_id: supplierResponse?.booking_id,
                            status: GetStatus(supplierResponse?.booking_status),
                        },
                    }],
            }
        ];
        loggerService.log("Hotel Booking Cancellation Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponseForCancelBooking = mapToCommonResponseForCancelBooking;
function GetStatus(status) {
    switch (status.toLowerCase()) {
        case "cancelled":
            return "CL";
            break;
        case "pending":
            return "PC";
            break;
        case "onrequest":
        case "failed":
            return "RQ";
            break;
        default:
            return "OT";
            break;
    }
}
//# sourceMappingURL=hotel-cancellation-response.maper.js.map