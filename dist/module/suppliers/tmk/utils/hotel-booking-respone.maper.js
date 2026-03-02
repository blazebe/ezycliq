"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponseForBooking = void 0;
const hotel_search_response_maper_1 = require("./hotel-search-response.maper");
const hotel_review_response_mapper_1 = require("./hotel-review-response.mapper");
const mapToCommonResponseForBooking = (supplierResponse, supplierConfig, searchCriteria, loggerService) => {
    try {
        const mappedData = [
            {
                index: `${supplierConfig.SuppId}_1_${Date.now()}`,
                supplierCode: supplierConfig.BrokerCode,
                hotelCode: supplierResponse?.hotel?.hotelCode?.toString(),
                hotelName: supplierResponse?.hotel?.name || "",
                countryCode: searchCriteria?.Supplier?.CountryCode,
                cityCode: supplierResponse?.hotel?.cityCode || "",
                additionalInfo: {
                    refundable: supplierResponse?.hotel?.rates[0].refundable ? "y" : "n",
                    facilities: supplierResponse?.hotel?.amenities?.map(obj => obj?.afn),
                    mealType: [...new Set(supplierResponse?.hotel?.rates?.map((rate) => (0, hotel_search_response_maper_1.GetMealCode)(rate?.boardType)))],
                    prefered: "n",
                    payAtHotel: "n",
                    offers: null,
                    mappingId: "",
                },
                hotelInfo: {
                    description: supplierResponse?.hotel?.description || "",
                    rating: supplierResponse?.hotel?.rating?.toString() || "",
                    location: supplierResponse?.hotel?.cityName || "",
                    address: supplierResponse?.hotel?.address || "",
                    images: supplierResponse?.hotel?.images?.map(obj => obj?.imageUrl) || [],
                    latitude: supplierResponse?.hotel?.geoLocation?.lat || "",
                    longitude: supplierResponse?.hotel?.geoLocation?.long || "",
                },
                rooms: supplierResponse?.hotel?.rates?.map((rate, idx) => ({
                    index: `1_${idx + 1}`,
                    roomCodes: rate?.rates?.flatMap((r) => r?.room?.map((rm) => rm?.roomType)) ?? [],
                    roomTypes: rate?.rates?.flatMap((r) => r?.room?.map((rm) => rm?.name)) ?? [],
                    mealCode: (0, hotel_search_response_maper_1.GetMealCode)(rate?.boardType),
                    mealType: (0, hotel_search_response_maper_1.GetMealType)(rate?.boardType),
                    supplierCurrency: rate?.currency,
                    supplierPrice: (0, hotel_search_response_maper_1.formatPrice)(rate?.price),
                    refundable: rate?.refundable ? "y" : "n",
                    roomLeft: "",
                    policies: (0, hotel_review_response_mapper_1.getCancellationPolicy)(rate?.rates),
                    bookingInfo: {
                        errata: "",
                        session_Id: searchCriteria?.Supplier?.bookingInfo?.session_Id,
                        bookStatus: GetBookStatus(supplierResponse?.bookingStatus),
                        supplierStatus: GetSupplierStatus(supplierResponse?.bookingStatus),
                        bookingNumber: supplierResponse?.bookingNumber,
                        bookingReferenceNumber: supplierResponse?.bookingReferenceNumber,
                        confirmationNumbers: supplierResponse?.confirmationNumbers,
                        specialRequest: supplierResponse?.specialRequest,
                        passenger: supplierResponse?.passenger?.map((obj, idx) => {
                            return {
                                index: (idx + 1)?.toString(),
                                roomId: obj?.roomId?.toString(),
                                title: obj?.title,
                                firstName: obj?.firstName,
                                lastName: obj?.lastName,
                                passengerType: obj?.passengerType,
                                contactCode: obj?.contactCode?.toString(),
                                contactNumber: obj?.contactNumber?.toString(),
                                emailId: obj?.emailId,
                                leadGuest: obj?.leadGuest?.toString(),
                                order: obj?.order?.toString()
                            };
                        })
                    },
                })),
            }
        ];
        loggerService.log("Hotel Booking Process Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponseForBooking = mapToCommonResponseForBooking;
function GetBookStatus(status) {
    switch (status.toLowerCase()) {
        case "confirmed":
        case "pending":
            return "HK";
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
function GetSupplierStatus(status) {
    switch (status.toLowerCase()) {
        case "confirmed":
            return "HK";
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
//# sourceMappingURL=hotel-booking-respone.maper.js.map