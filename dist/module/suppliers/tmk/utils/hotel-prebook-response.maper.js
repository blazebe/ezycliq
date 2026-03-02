"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponseForPreBook = void 0;
const hotel_search_response_maper_1 = require("./hotel-search-response.maper");
const hotel_review_response_mapper_1 = require("./hotel-review-response.mapper");
const mapToCommonResponseForPreBook = (supplierResponse, supplierConfig, hotelStaticData, countryCode, loggerService) => {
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
                    refundable: supplierResponse?.roomGroup[0]?.refundable ? "y" : "n",
                    facilities: hotelStaticData?.facilities || [],
                    mealType: [...new Set(supplierResponse?.roomGroup?.map((rate) => (0, hotel_search_response_maper_1.GetMealCode)(rate?.boardType)))],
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
                rooms: supplierResponse?.roomGroup?.map((rate, idx) => ({
                    index: `1_${idx + 1}`,
                    roomCodes: rate?.rates?.flatMap((r) => r?.room?.map((rm) => rm?.roomType)) ?? [],
                    roomTypes: rate?.rates?.flatMap((r) => r?.room?.map((rm) => rm?.name)) ?? [],
                    mealCode: (0, hotel_search_response_maper_1.GetMealCode)(rate?.boardType),
                    mealType: (0, hotel_search_response_maper_1.GetMealType)(rate?.boardType),
                    supplierCurrency: rate?.currency,
                    supplierPrice: (0, hotel_search_response_maper_1.formatPrice)(rate?.price),
                    refundable: rate?.refundable ? "y" : "n",
                    roomLeft: "",
                    policies: (0, hotel_review_response_mapper_1.getCancellationPolicy)(rate.rates),
                    bookingInfo: {
                        errata: "",
                        rateGroupKey: rate?.rateGroupKey,
                        session_Id: supplierResponse?.session_Id,
                    },
                })),
            }
        ];
        loggerService.log("Hotel PreBook Process Common Response mapping completed.");
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponseForPreBook = mapToCommonResponseForPreBook;
//# sourceMappingURL=hotel-prebook-response.maper.js.map