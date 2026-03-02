"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapToCommonResponse = void 0;
const mapToCommonResponse = (hotelList, supplierConfig, hotelStaticData, countryCode, loggerService) => {
    try {
        const staticHotelMap = new Map();
        hotelStaticData?.forEach((item) => {
            staticHotelMap.set(item?.hotelCode?.toString(), item);
        });
        const mappedData = hotelList
            ?.filter((hotel) => hotel?.hotelCode && staticHotelMap.has(hotel?.hotelCode))
            .map((hotel, index) => {
            const hotelCode = hotel?.hotelCode?.toString();
            const hotelStaticData = staticHotelMap.get(hotelCode);
            if (!hotelStaticData) {
                loggerService.log(`Hotel Static Data not found for this Hotel Code: ${hotelCode}`);
                return null;
            }
            return {
                index: `${supplierConfig?.SuppId}_${index + 1}_${Date.now()}`,
                supplierCode: supplierConfig?.BrokerCode,
                hotelCode,
                hotelName: hotelStaticData?.hotelName,
                countryCode,
                cityCode: hotelStaticData?.cityCode,
                additionalInfo: {
                    refundable: hotel?.rooms?.some((room) => room?.refundable === true) ? 'y' : 'n',
                    facilities: hotelStaticData?.facilities,
                    mealType: [...new Set([getMealCode(supplierConfig?.BrokerCode, hotel?.boardCode)])],
                    prefered: 'n',
                    payAtHotel: 'n',
                    offers: null,
                    mappingId: '',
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
                        roomCodes: hotel?.rooms?.map((obj) => obj?.description?.trim()),
                        roomTypes: hotel?.rooms?.map((obj) => obj?.description?.trim()),
                        mealCode: getMealCode(supplierConfig?.BrokerCode, hotel?.boardCode),
                        mealType: getMealType(supplierConfig?.BrokerCode, hotel?.boardCode),
                        supplierCurrency: hotel?.price?.currency,
                        supplierPrice: hotel?.price?.net?.toString(),
                        refundable: hotel?.rooms?.some((room) => room?.refundable === true) ? 'y' : 'n',
                        roomLeft: '',
                        policies: [],
                        bookingInfo: {
                            errata: '',
                        },
                    },
                ],
            };
        })
            ?.filter(Boolean);
        if (!mappedData?.length) {
            loggerService.warn("No hotels were returned. This may be due to discrepancies between the supplier's hotel response and our static hotel data.");
        }
        loggerService.log('Hotel Availability Common Response mapping completed.');
        return mappedData;
    }
    catch (error) {
        loggerService.error(`Error occurred in building common response: ${error?.message || error}`);
        return null;
    }
};
exports.mapToCommonResponse = mapToCommonResponse;
function getMealCode(supplierCode, supplierBoardCode) {
    if (!supplierCode || !supplierBoardCode)
        return 'OT';
    const supplier = supplierCode?.toUpperCase();
    const boardCode = supplierBoardCode?.trim()?.toUpperCase();
    if (supplier == 'GRN') {
        switch (boardCode) {
            case 'Room Only':
                return 'RO';
            case 'Bed and Breakfast':
                return 'BB';
            case 'Half Board':
                return 'HB';
            case 'Full Board':
                return 'FB';
            case 'All Inclusive':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'RPRO') {
        switch (boardCode) {
            case 'RO':
                return 'RO';
            case 'BB':
            case 'BKCO':
            case 'RB':
            case 'BKVP':
            case 'AMB':
            case 'ALG':
                return 'BB';
            case 'HB':
            case 'HV':
            case 'BEN':
            case 'DXD':
            case 'HC':
            case 'HFF':
            case 'HBB':
            case 'DNN':
            case 'ABC':
            case 'HBLDS':
            case 'GGG':
            case 'HBP':
            case 'HBH':
            case 'RD':
            case 'MZS':
            case 'LNC':
            case 'BBG':
            case 'HBS':
            case 'IFT':
            case 'TTTT':
            case 'HBLD':
            case 'DLL':
            case 'LLL':
            case 'CB':
            case 'CD':
            case 'STD':
            case 'HBPR':
            case 'RL':
            case 'HBLSM':
            case 'HBD':
            case 'P':
            case 'GC':
            case 'HBSP':
                return 'HB';
            case 'FB':
            case 'FBB':
            case 'RRR':
            case 'FBS':
            case 'Y':
            case 'SAH':
            case 'FBP':
            case 'FBH':
            case 'NDR':
            case 'FBPR':
                return 'FB';
            case 'AI':
            case 'AIS':
            case 'DALL':
            case 'DD':
            case 'AIPL':
            case 'GA':
            case 'GB':
            case 'CG':
            case 'SAI':
            case 'UAL':
            case 'UAI':
            case 'XL':
            case 'PLLL':
            case 'UAIS':
            case 'SAIV':
            case 'GAI':
            case 'PA':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'OTL') {
        switch (boardCode?.toLowerCase()) {
            case 'room only':
            case 'ro':
            case 'room only basis*':
                return 'RO';
            case 'bed & breakfast':
            case 'bed and breakfast':
            case 'bb':
            case 'breakfast':
                return 'BB';
            case 'half board':
            case 'hb':
            case 'room and board':
                return 'HB';
            case 'full board':
            case 'fb':
                return 'FB';
            case 'all inclusive':
            case 'ai':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'MGR') {
        switch (boardCode) {
            case 'HM':
            case 'MB':
            case 'MP':
            case 'MM':
            case 'ML':
            case 'HB':
                return 'HB';
            case 'PC':
            case 'PV':
            case 'PE':
            case 'PM':
            case 'FB':
            case 'PP':
                return 'FB';
            case 'SA':
            case 'SC':
            case 'RO':
                return 'RO';
            case 'TI':
            case 'TP':
            case 'TS':
            case 'AI':
                return 'AI';
            case 'HD':
            case 'BB':
                return 'BB';
            case 'DP':
            case 'QS':
            case 'SP':
                return 'OT';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'SUN') {
        switch (boardCode) {
            case '1':
            case '1#10':
                return 'RO';
            case '4':
            case '4#7':
                return 'HB';
            case '5':
            case '5#8':
                return 'FB';
            case '3#1':
            case '3#2':
            case '3':
                return 'BB';
            case '6#3':
            case '6#4':
            case '6':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'TBOH') {
        switch (boardCode) {
            case 'All_Inclusive_All_Meal':
            case 'All Inclusive All Meal':
                return 'AI';
            case 'Full_Board':
            case 'Full Board':
                return 'FB';
            case 'Half_Board':
            case 'Room_Only':
            case 'Room Only':
                return 'RO';
            case 'BreakFast':
                return 'BB';
            case 'Half Board':
            case 'Lunch':
            case 'Dinner':
            case 'BreakFast_Lunch':
                return 'HB';
            case 'Breakfast_For_2':
            case 'Breakfast_For_1':
                return 'OT';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'YOU') {
        switch (boardCode) {
            case 'RO':
                return 'RO';
            case 'SC':
                return 'OT';
            case 'HB':
                return 'HB';
            case 'FB':
                return 'FB';
            case 'AI':
                return 'AI';
            case 'BB':
                return 'BB';
            case 'FB plus':
                return 'FB';
            case 'FB-LE':
                return 'FB';
            case 'FB-FE':
                return 'FB';
            case 'AI-LE':
                return 'AI';
            case 'AI-LI':
                return 'AI';
            case 'AI-FE':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'STUBA') {
        switch (boardCode) {
            case '1000041':
                return 'RO';
            case '1000019':
                return 'HB';
            case '1000021':
                return 'FB';
            case '1000002':
                return 'AI';
            case '1000075':
                return 'HB';
            case '1':
                return 'BB';
            case '1000076':
                return 'HB';
            case '1000028':
                return 'BB';
            case '1000208':
                return 'BB';
            case '1000064':
                return 'BB';
            case '1000004':
                return 'BB';
            case '1000005':
                return 'BB';
            case '1000030':
                return 'BB';
            case '1000018':
                return 'BB';
            case '1000130':
                return 'AI';
            case '1000147':
                return 'HB';
            case '1000081':
                return 'HB';
            case '1000083':
                return 'FB';
            case '1000069':
                return 'RO';
            case '1000508':
                return 'HB';
            case '1000689':
                return 'FB';
            case '1000192':
                return 'FB';
            case '1001222':
                return 'HB';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'YAG') {
        switch (boardCode) {
            case '1':
                return 'RO';
            case '2':
                return 'BB';
            case '3':
                return 'HB';
            case '4':
                return 'FB';
            case '5':
                return 'AI';
            case '6':
                return 'OT';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'TRL') {
        switch (boardCode?.toLowerCase()) {
            case 'room only':
            case 'room only (non-refundable)':
            case 'breakfast for 1 person':
            case 'self-catering':
            case 'breakfast, breakfast for 2 persons':
            case 'breakfast included for 2 pax':
            case 'room only disney':
            case 'breakfast for 2, free welcome drink':
                return 'RO';
            case 'bed and continental buffet':
            case 'buffet style breakfast at hotel':
            case 'breakfast, parking':
            case 'full breakfast, free wifi':
            case 'hot breakfast':
            case "irish buffet b'fast":
            case 'spa access, breakfast buffet':
            case 'breakfast, afternoon tea':
            case 'breakfast, welcome drink, afternoon tea':
            case 'bed and breakfast (bed and breakfast)':
            case 'bed and breakfast for 2 guests':
            case 'grab and go breakfast':
            case 'free welcome drink, breakfast buffet':
            case 'full american buffet breakfast':
            case 'breakfast - cold buffet':
            case 'cafe da manha':
            case 'free wifi, continental breakfast':
            case 'spa access, free breakfast':
            case 'breakfast buffet, spa access':
            case 'bed + breakfast buffet':
            case 'breakfast buffet, free welcome drink':
            case 'breakfast, parking, welcome drink':
            case 'complimentary american breakfast':
            case 'breakfast buffet, free breakfast':
            case 'breakfast buffet, full kitchen':
            case 'breakfast, airport transfer [both ways]':
            case 'continental breakfast buffet':
            case 'bed + american breakfast':
            case 'bed + continental breakfast':
            case 'free breakfast, free welcome drink':
            case 'in room continental breakfast tray':
            case 'american buffet breakfast':
            case 'bed and scottish breakfast':
            case 'breakfast board':
            case 'breakfast, free wifi':
            case 'breakfast, local breakfast':
            case 'free welcome drink, free breakfast':
            case 'breakfast incl':
            case 'continental breakfast, full kitchen':
            case 'american breakfast buffet':
            case 'breakfast':
            case 'bed and breakfast':
            case 'bed & breakfast':
                return 'BB';
            case 'half board (hb)':
            case 'breakfast, dinner, welcome drink':
            case 'half board / modified american plan':
            case 'half board plus':
            case 'half board':
            case 'breakfast and dinner included':
            case 'half board + beverage':
            case 'breakfast and dinner / half board':
            case 'half board with dine around':
                return 'HB';
            case 'full board + beverage':
            case 'full breakfast, lunch and dinner':
            case 'full full board':
            case 'full board':
            case 'breakfast, lunch and dinner included':
                return 'FB';
            case 'all included':
            case 'hard all inclusive':
            case 'all inclusive':
            case 'all inclusive standard':
            case 'all inclusive special':
                return 'AI';
            case 'food and bev credit per day / room 2nt min':
            case 'free mini bar':
            case '2 complimentary buffet credits':
            case 'airport transfer [both ways]':
            case 'free premium wifi':
                return 'OT';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'BAB') {
        switch (boardCode) {
            case '1':
                return 'RO';
            case '3':
                return 'BB';
            case '2':
                return 'HB';
            case '4':
                return 'FB';
            case '5':
                return 'AI';
            case '6':
                return 'OT';
            case '7':
                return 'BB';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'BWE') {
        switch (boardCode) {
            case 'AI':
            case 'ALL INCLUSIVE':
                return 'AI';
            case 'ALL-INCLUSIVE-GOLD':
                return 'AI';
            case 'ALL-INCLUSIVE-LIGHT':
                return 'AI';
            case 'AI-P':
                return 'AI';
            case 'ALL-INCLUSIVE-PREMIU':
                return 'AI';
            case 'BB':
            case 'BED AND BREAKFAST':
            case 'BED & BREAKFAST':
                return 'BB';
            case 'E-CLASS-ALL-INCLUSIV':
                return 'AI';
            case 'FB':
            case 'FULL BOARD':
                return 'FB';
            case 'FULL-BOARD-PLUS':
                return 'FB';
            case 'HB':
                return 'HB';
            case 'HALF-BOARD-DINE-AROU':
                return 'HB';
            case 'HBPS':
                return 'HB';
            case 'PREMIUM-ALL-INCLUSIV':
                return 'AI';
            case 'RO':
            case 'ROOM ONLY':
                return 'RO';
            case 'SC':
                return 'OT';
            case 'S-CLASS-ALL-INCLUSIV':
                return 'AI';
            case 'UAI':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'HB') {
        switch (boardCode.toUpperCase()) {
            case 'BH':
                return 'BB';
            case 'DX':
                return 'OT';
            case 'FH':
                return 'HB';
            case 'HH':
                return 'HB';
            case 'AB':
                return 'BB';
            case 'AI':
                return 'AI';
            case 'AS':
                return 'AI';
            case 'B1':
                return 'RO';
            case 'B2':
                return 'RO';
            case 'BB':
                return 'BB';
            case 'CB':
                return 'BB';
            case 'CE':
                return 'HB';
            case 'CO':
                return 'HB';
            case 'DB':
                return 'BB';
            case 'DD':
                return 'OT';
            case 'FB':
                return 'FB';
            case 'FE':
                return 'FB';
            case 'FL':
                return 'FB';
            case 'FR':
                return 'FB';
            case 'FS':
                return 'FB';
            case 'GB':
                return 'BB';
            case 'HB':
                return 'HB';
            case 'HL':
                return 'HB';
            case 'HR':
                return 'HB';
            case 'HS':
                return 'HB';
            case 'IB':
                return 'BB';
            case 'LB':
                return 'BB';
            case 'MB':
                return 'HB';
            case 'PB':
                return 'FB';
            case 'QB':
                return 'BB';
            case 'QM':
                return 'OT';
            case 'QS':
                return 'OT';
            case 'RO':
                return 'RO';
            case 'SB':
                return 'BB';
            case 'SC':
                return 'RO';
            case 'TL':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'JMB') {
        switch (boardCode) {
            case 'FB':
                return 'FB';
            case 'SC':
                return 'RO';
            case 'AS':
                return 'AI';
            case 'BB':
                return 'BB';
            case 'HB':
                return 'HB';
            case 'AI':
                return 'AI';
            case 'RO':
                return 'RO';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'HMB') {
        switch (boardCode) {
            case 'PC':
                return 'FB';
            case 'AD':
                return 'BB';
            case 'MP':
                return 'HB';
            case 'TI':
                return 'AI';
            case 'SA':
                return 'RO';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'REST') {
        switch (boardCode) {
            case 'CA':
            case 'GC':
            case 'FI':
                return 'OT';
            case 'BB':
            case 'AD':
                return 'BB';
            case 'MP':
            case 'HB':
            case 'HL':
            case 'HC':
            case 'AM':
                return 'HB';
            case 'TI':
            case 'AI':
            case 'JB':
                return 'AI';
            case 'SA':
            case 'RO':
            case 'OB':
                return 'RO';
            case 'PC':
            case 'FB':
                return 'FB';
            default:
                return 'OT';
        }
    }
    else if (supplier == 'TTHOTTEST') {
        switch (boardCode) {
            case 'DP':
                return 'OT';
            case 'HD':
                return 'BB';
            case 'HM':
                return 'HB';
            case 'MB':
                return 'HB';
            case 'ML':
                return 'HB';
            case 'MM':
                return 'HB';
            case 'MP':
                return 'HB';
            case 'PC':
                return 'FB';
            case 'PE':
                return 'FB';
            case 'PM':
                return 'FB';
            case 'PP':
                return 'FB';
            case 'PV':
                return 'FB';
            case 'QS':
                return 'OT';
            case 'SA':
                return 'RO';
            case 'SP':
                return 'OT';
            case 'TI':
            case 'TP':
                return 'AI';
            case 'TS':
                return 'AI';
            default:
                return 'OT';
        }
    }
    else
        return 'OT';
}
function getMealType(supplierCode, boardCode) {
    const code = boardCode?.trim()?.toUpperCase();
    const supplier = supplierCode?.toUpperCase();
    if (supplier === 'HB') {
        switch (code) {
            case 'BH':
                return '1 Bed and BreakFast + 1 Half Board';
            case 'DX':
                return 'Disney Delux Dining';
            case 'FH':
                return '1 Half Board + 1 Full Board';
            case 'HH':
                return 'Disney HB Hotel: Dinner at Hotel';
            case 'AB':
                return 'American BreakFast';
            case 'AI':
                return 'All Inclusive';
            case 'AS':
                return 'All Inclusive Premium';
            case 'B1':
                return 'BreakFast for one guest';
            case 'B2':
                return 'BreakFast for two guests';
            case 'BB':
                return 'Bed and BreakFast';
            case 'CB':
                return 'Continental BreakFast';
            case 'CE':
                return 'Dinner Included';
            case 'CO':
                return 'LUNCH Included';
            case 'DB':
                return 'Buffet BreakFast';
            case 'DD':
                return 'Disney Dining';
            case 'FB':
                return 'Full Board';
            case 'FE':
                return 'Disney Full Board Extra Plus';
            case 'FL':
                return 'Disney Full Board Plus';
            case 'FR':
                return 'Disney Full Board Premium';
            case 'FS':
                return 'Disney Full Board Standard';
            case 'GB':
                return 'English BreakFast';
            case 'HB':
                return 'Half Board';
            case 'HL':
                return 'Disney Half Board Plus';
            case 'HR':
                return 'Disney Half Board Premium';
            case 'HS':
                return 'Disney Half Board Standard';
            case 'IB':
                return 'Irish BreakFast';
            case 'LB':
                return 'Light BreakFast';
            case 'MB':
                return 'Half Board with Beverages Included';
            case 'PB':
                return 'Full Board Beverages Included';
            case 'QB':
                return 'Disney Quick Service BreakFast';
            case 'QM':
                return 'Disney Quick Service Meal';
            case 'QS':
                return 'Disney Quick Service';
            case 'RO':
                return 'Room Only';
            case 'SB':
                return 'Scottish BreakFast';
            case 'SC':
                return 'Self Catering';
            case 'TL':
                return 'All Inclusive Soft';
            default:
                return code;
        }
    }
    else if (supplier === 'RPRO') {
        switch (code) {
            case 'AIPL':
                return 'All Inclusive Plus';
            case 'BKCO':
                return 'Breakfast ECO';
            case 'BKVP':
                return 'Breakfast VIP';
            case 'HC':
                return 'Half Board ECO';
            case 'DYU':
                return 'Day Use';
            case 'RD':
                return 'Half Board';
            case 'PB':
                return 'Overnight and Brunch';
            case 'SAI':
                return 'Soft All Inclusive';
            case 'ALG':
                return 'Deluxe Breakfast';
            case 'FBB':
                return 'Full Board Include Drinks';
            case 'EC':
                return 'E-Class';
            case 'CD':
                return 'Christmas Dinner included';
            case 'P':
                return 'Easter Lunch included';
            case 'GA':
                return 'Golden All-Inclusive';
            case 'UAI':
                return 'Ultra All Inclusive';
            case 'BBG':
                return 'Half Board Lunch Deluxe';
            case 'RO':
                return 'Room Only';
            case 'IFT':
                return 'Iftar Only';
            case 'HFF':
                return 'Half Board Standard Lunch';
            case 'D':
                return 'Breakfast and Dinner included';
            case 'SAIV':
                return 'Select All Inclusive';
            case 'HBP':
                return 'Half Board - Formula Plus';
            case 'BEN':
                return 'Half Board Dinner Deluxe';
            case 'HV':
                return 'Half Board VIP';
            case 'GGG':
                return 'Half Board Standard Dinner';
            case 'STD':
                return 'Standard Dinner';
            case 'HBLSM':
                return 'Half Board - Lunch included (Set Menu)';
            case 'HBLD':
                return 'Half Board - Lunch or dinner';
            case 'SC':
                return 'S-Class';
            case 'RRR':
                return 'Full Board Standard';
            case 'LNC':
                return 'Lunch';
            case 'XL':
                return 'All Inclusive XXL';
            case 'GB':
                return 'Hard AI';
            case 'NDR':
                return 'Full Board Deluxe';
            case 'GAI':
                return 'Gourmet All Inclusive';
            case 'FB':
                return 'Full Board';
            case 'S':
                return 'Self Catering';
            case 'LDSD':
                return 'Lunch or Dinner with Soft Drink';
            case 'DALL':
                return 'Dine Around All Inclusive';
            case 'FBS':
                return 'Full Board - Formula Standard';
            case 'FBH':
                return 'Full Board - Formula Hotel';
            case 'UAL':
                return 'Ultra Luxury All Inclusive';
            case 'MZS':
                return 'Half Board + Soft All Inclusive';
            case 'LLL':
                return 'Half Board - Lunch (No Drinks)';
            case 'HBD':
                return 'Half board - Dinner included';
            case 'DXD':
                return 'Deluxe dinner';
            case 'FBP':
                return 'Full Board - Formula Plus';
            case 'BC':
                return '02 Coffee Break + Lunch';
            case 'DLL':
                return 'Deluxe lunch';
            case 'HBH':
                return 'Half Board - Formula Hotel';
            case 'PLLL':
                return 'Platinum All Inclusive';
            case 'FBPR':
                return 'Full Board - Formula Premium';
            case 'PA':
                return 'Premium AI';
            case 'HBPR':
                return 'Half Board - Formula Premium';
            case 'DNN':
                return 'Dinner';
            case 'HBSP':
                return 'Half Board & SPA';
            case 'AIS':
                return 'All inclusive Soft (Without Alcohol)';
            case 'UAIS':
                return 'Ultra All Inclusive Soft';
            case 'GC':
                return 'Half Board - Lunch Included';
            case 'LD':
                return 'Lunch and Dinner';
            case 'AMB':
                return 'American breakfast buffet';
            case 'RB':
                return 'Breakfast included';
            case 'SAH':
                return 'Sahour and Iftar';
            case 'TTTT':
                return 'HALF BOARD - DINNER (NO DRINKS)';
            case 'CB':
                return '01 Coffee Break +Lunch';
            case 'HBS':
                return 'Half Board - Formula Standard';
            case 'CG':
                return 'All Inclusive Premium';
            case 'SLC':
                return 'Standard lunch';
            case 'AI':
                return 'All Inclusive';
            case 'RL':
                return 'Half Board - Lunch included';
            case 'Y':
                return "New Year's Eve Dinner included";
            case 'HBLDS':
                return 'Half board - Lunch or dinner (set menu)';
            case 'DD':
                return 'Full  Board (No Drinks)';
            case 'HBB':
                return 'Half Board include Drinks';
            default:
                return code;
        }
    }
    else if (supplier === 'OTL') {
        switch (code) {
            case 'ROOM ONLY':
            case 'RO':
                return 'Room Only';
            case 'BED & BREAKFAST':
            case 'BED AND BREAKFAST':
            case 'BB':
            case 'BREAKFAST':
                return 'Bed and Breakfast';
            case 'HALF BOARD':
            case 'HB':
                return 'Half Board';
            case 'FULL BOARD':
            case 'FB':
                return 'Full Board';
            case 'ALL INCLUSIVE':
            case 'AI':
                return 'All Inclusive';
            default:
                return code;
        }
    }
    else if (supplier === 'REST') {
        switch (code) {
            case 'CA':
                return 'Comida Adicional';
            case 'BB':
            case 'AD':
                return 'Bed & BreakFast';
            case 'MP':
            case 'HB':
            case 'HL':
            case 'HC':
                return 'Half Board';
            case 'TI':
            case 'AI':
                return 'All Inclusive';
            case 'SA':
            case 'RO':
            case 'OB':
                return 'Room Only';
            case 'PC':
            case 'FB':
                return 'Full Board';
            case 'FI':
                return 'New Years Eve dinner';
            case 'AM':
                return 'Bed and Breakfast and 1 day Half Board';
            case 'JB':
                return 'All Inclusive W/O Alcohol';
            default:
                return code;
        }
    }
    else if (supplier == 'MGR') {
        switch (code) {
            case 'HM':
                return 'B&B + HB';
            case 'MB':
                return 'Half Board With Drinks';
            case 'MP':
                return 'Half Board';
            case 'PC':
                return 'Full Board';
            case 'PV':
                return 'Full board With Drinks';
            case 'SA':
                return 'Room Only';
            case 'SP':
                return 'As Per Program';
            case 'TI':
                return 'All Inclusive';
            case 'TP':
                return 'All Inclusive Premium';
            case 'SC':
                return 'Self-catering';
            case 'HD':
                return 'Bed & Breakfast';
            case 'DP':
                return 'Standar meal plan';
            case 'ML':
                return 'Half board plus';
            case 'MM':
                return 'Half board premium';
            case 'PE':
                return 'Full board extra plus';
            case 'PM':
                return 'Full board premium';
            case 'PP':
                return 'Full board plus';
            case 'QS':
                return 'Plan de comida rápida';
            case 'TS':
                return 'All Inclusive Soft';
            default:
                return 'Room Only';
        }
    }
    else if (supplier == 'SUN') {
        switch (code) {
            case '1':
                return 'No meals';
            case '4':
                return 'Half board';
            case '5':
                return 'Full board';
            case '1#10':
                return 'No meals#Self catering';
            case '3#1':
                return 'Breakfast#Continental';
            case '3#2':
                return 'Breakfast#Buffet';
            case '4#7':
                return 'Half board#Plus';
            case '5#8':
                return 'Full board#Plus';
            case '6#3':
                return 'All inclusive#Light';
            case '6#4':
                return 'All inclusive#Gold';
            case '6':
                return 'All Inclusive';
            case '3':
                return 'Breakfast';
            default:
                return 'Room Only';
        }
    }
    else if (supplier == 'TBOH') {
        switch (code) {
            case 'All_Inclusive_All_Meal':
                return 'All inclusive All Meal';
            case 'Full_Board':
                return 'Full Board';
            case 'Half_Board':
                return 'Half Board';
            case 'Room_Only':
                return 'Room Only';
            case 'BreakFast':
                return 'BreakFast';
            case 'Lunch':
                return 'Lunch';
            case 'Dinner':
                return 'Dinner';
            case 'BreakFast_Lunch':
                return 'BreakFast Lunch';
            case 'Breakfast_For_2':
                return 'Breakfast For 2';
            case 'Breakfast_For_1':
                return 'Breakfast For 1';
            default:
                return code;
        }
    }
    else if (supplier == 'YOU') {
        switch (code.toUpperCase()) {
            case 'RO':
                return 'Room Only: The price includes accommodation only.';
            case 'SC':
                return 'Self Catering: The price includes accommodation only, in rooms or apartments in which there are facilities such as kitchenette, where guests can prepare at least light meals.';
            case 'HB':
                return 'Half Board: The price includes accommodation, breakfast, and either lunch or dinner.';
            case 'FB':
                return 'Full Board: The price includes accommodation, breakfast, lunch and dinner.';
            case 'AI':
                return 'All Inclusive';
            case 'BB':
                return 'Bed and Breakfast: The price includes accommodation and breakfast.';
            case 'FB plus':
                return 'Full Board plus: The price includes accommodation, breakfast, lunch and dinner plus alcoholic and/or soft drinks served only during meals.';
            case 'FB-LE':
                return 'Full board - light excursions Cruises only';
            case 'FB-FE':
                return 'Full board - full excursions Cruises only';
            case 'AI-LE':
                return 'All Inclusive - light excursions Cruises only';
            case 'AI-LI':
                return 'All Inclusive LI';
            case 'AI-FE':
                return 'All Inclusive - full excursions Cruises only';
            default:
                return code;
        }
    }
    else if (supplier == 'STUBA') {
        switch (code) {
            case '1000041':
                return 'Room Only';
            case '1000019':
                return 'Half board';
            case '1000021':
                return 'Full Board';
            case '1000002':
                return 'All Inclusive';
            case '1000075':
                return 'Lunch';
            case '1':
                return 'Breakfast';
            case '1000076':
                return 'Dinner';
            case '1000028':
                return 'Hot Breakfast';
            case '1000208':
                return 'Breakfast For 2';
            case '1000064':
                return 'Buffet Breakfast';
            case '1000004':
                return 'Continental Breakfast';
            case '1000005':
                return 'American Breakfast';
            case '1000030':
                return 'Full Breakfast';
            case '1000018':
                return 'Bed and breakfast';
            case '1000130':
                return 'All Inclusive Special';
            case '1000147':
                return 'Half Board';
            case '1000081':
                return 'Half Boad With Beverages Included';
            case '1000083':
                return 'Full Board Beverages Included';
            case '1000069':
                return 'Self Catering';
            case '1000508':
                return 'Full Breakfast And Dinner';
            case '1000689':
                return 'Full Breakfast, Lunch And Dinner';
            case '1000192':
                return 'Israeli Breakfast, Lunch And Dinner';
            case '1001222':
                return 'HALF BOARD WITH BEVERAGES INCLUDED';
            default:
                return code;
        }
    }
    else if (supplier == 'YAG') {
        switch (code) {
            case '1':
                return 'Room Only';
            case '2':
                return 'Bed and Breakfast';
            case '3':
                return 'Half Board';
            case '4':
                return 'Full Board';
            case '5':
                return 'All Inclusive';
            case '6':
                return 'Self Catering';
            default:
                return code;
        }
    }
    else if (supplier == 'BAB') {
        switch (code) {
            case '1':
                return 'Room Only';
            case '3':
                return 'Bed and Breakfast';
            case '2':
                return 'Half Board';
            case '4':
                return 'Full Board';
            case '5':
                return 'All Inclusive';
            case '6':
                return 'Self Catering';
            case '7':
                return 'Continental Breakfast';
            default:
                return code;
        }
    }
    else if (supplier == 'BWE') {
        switch (code) {
            case 'AI':
                return 'All Inclusive';
            case 'ALL-INCLUSIVE-GOLD':
                return 'All Inclusive Gold';
            case 'ALL-INCLUSIVE-LIGHT':
                return 'All Inclusive Light';
            case 'AI-P':
                return 'All Inclusive Plus';
            case 'ALL-INCLUSIVE-PREMIU':
                return 'All Inclusive Premium';
            case 'BB':
                return 'Bed And Breakfast';
            case 'E-CLASS-ALL-INCLUSIV':
                return 'E-Class All Inclusive';
            case 'FB':
                return 'Full Board';
            case 'FULL-BOARD-PLUS':
                return 'Full Board Plus';
            case 'HB':
                return 'Half Board';
            case 'HALF-BOARD-DINE-AROU':
                return 'Half Board Dine Around';
            case 'HBPS':
                return 'Half Board Plus';
            case 'PREMIUM-ALL-INCLUSIV':
                return 'Premium All Inclusivet';
            case 'RO':
                return 'Room Only';
            case 'SC':
                return 'Self Catering';
            case 'S-CLASS-ALL-INCLUSIV':
                return 'S-Class All Inclusive';
            case 'UAI':
                return 'Ultra All Inclusive';
            default:
                return code;
        }
    }
    else if (supplier == 'JMB') {
        switch (code) {
            case 'FB':
                return 'FULL BOARD';
            case 'SC':
                return 'SELF CATERING';
            case 'AS':
                return 'ALL INCLUSIVE SOFT';
            case 'BB':
                return 'BED & BREAKFAST';
            case 'HB':
                return 'HALF BOARD';
            case 'AI':
                return 'ALL INCLUSIVE';
            case 'RO':
                return 'ROOM ONLY';
            default:
                return code;
        }
    }
    else if (supplier == 'HMB') {
        switch (code) {
            case 'PC':
                return 'FULL BOARD';
            case 'AD':
                return 'BED & BREAKFAST';
            case 'MP':
                return 'HALF BOARD';
            case 'TI':
                return 'ALL INCLUSIVE';
            case 'SA':
                return 'ROOM ONLY';
            default:
                return code;
        }
    }
    else if (supplier == 'TRL') {
        switch (code.toLowerCase()) {
            case 'room only (non-refundable)':
            case 'breakfast for 1 person':
            case 'self-catering':
            case 'breakfast, breakfast for 2 persons':
            case 'breakfast included for 2 pax':
            case 'room only disney':
            case 'room only':
            case 'breakfast for 2, free welcome drink':
                return 'Room Only';
            case 'bed and continental buffet':
            case 'buffet style breakfast at hotel':
            case 'breakfast, parking':
            case 'full breakfast, free wifi':
            case 'hot breakfast':
            case "irish buffet b'fast":
            case 'spa access, breakfast buffet':
            case 'breakfast, afternoon tea':
            case 'breakfast, welcome drink, afternoon tea':
            case 'bed and breakfast (bed and breakfast)':
            case 'grab and go breakfast':
            case 'free welcome drink, breakfast buffet':
            case 'full american buffet breakfast':
            case 'breakfast - cold buffet':
            case 'cafe da manha':
            case 'free wifi, continental breakfast':
            case 'spa access, free breakfast':
            case 'breakfast buffet, spa access':
            case 'bed + breakfast buffet':
            case 'breakfast buffet, free welcome drink':
            case 'breakfast, parking, welcome drink':
            case 'complimentary american breakfast':
            case 'breakfast buffet, free breakfast':
            case 'breakfast buffet, full kitchen':
            case 'breakfast, airport transfer [both ways]':
            case 'continental breakfast buffet':
            case 'bed + american breakfast':
            case 'bed + continental breakfast':
            case 'free breakfast, free welcome drink':
            case 'in room continental breakfast tray':
            case 'american buffet breakfast':
            case 'bed and scottish breakfast':
            case 'breakfast board':
            case 'breakfast, free wifi':
            case 'breakfast, local breakfast':
            case 'free welcome drink, free breakfast':
            case 'breakfast incl':
            case 'continental breakfast, full kitchen':
            case 'american breakfast buffet':
            case 'bed and breakfast':
            case 'bed & breakfast':
                return 'Bed & Breakfast';
            case 'half board (hb)':
            case 'half board':
            case 'breakfast, dinner, welcome drink':
            case 'half board / modified american plan':
            case 'half board plus':
            case 'breakfast and dinner included':
            case 'half board + beverage':
            case 'breakfast and dinner / half board':
            case 'half board with dine around':
                return 'Half Board';
            case 'full board + beverage':
            case 'full breakfast, lunch and dinner':
            case 'full full board':
            case 'full board':
            case 'breakfast, lunch and dinner included':
                return 'Full Board';
            case 'all included':
            case 'all inclusive':
            case 'hard all inclusive':
            case 'all inclusive standard':
            case 'all inclusive special':
                return 'All Inclusive';
            case 'food and bev credit per day / room 2nt min':
            case 'free mini bar':
            case '2 complimentary buffet credits':
            case 'airport transfer [both ways]':
            case 'free premium wifi':
                return 'Other';
            default:
                return code;
        }
    }
    else if (supplier == 'GRN') {
        switch (code.toLowerCase()) {
            case 'room only':
                return 'Room Only';
            case 'bed and breakfast':
            case 'bed & breakfast':
                return 'Bed & Breakfast';
            case 'half board':
                return 'Half Board';
            case 'full board':
                return 'Full Board';
            case 'all inclusive':
                return 'All Inclusive';
            default:
                return code;
        }
    }
    else if (supplier == 'TTHOTTEST') {
        switch (code) {
            case 'DP':
                return 'Standar meal plan';
            case 'HD':
                return 'Bed & Breakfast';
            case 'HM':
                return 'B&B + HB';
            case 'MB':
                return 'Half Board With Drinks';
            case 'ML':
                return 'Half board plus';
            case 'MM':
                return 'Half board premium';
            case 'MP':
                return 'Half Board';
            case 'PC':
                return 'Full Board';
            case 'PE':
                return 'Full board extra plus';
            case 'PM':
                return 'Full board premium';
            case 'PP':
                return 'Full board plus';
            case 'PV':
                return 'Full board With Drinks';
            case 'QS':
                return 'Plan de comida rápida';
            case 'SA':
                return 'Room Only';
            case 'SP':
                return 'As Per Program';
            case 'SC':
                return 'Self-catering';
            case 'TI':
            case 'TP':
                return 'All Inclusive';
            case 'TS':
                return 'All Inclusive Soft';
            default:
                return code;
        }
    }
    return code;
}
//# sourceMappingURL=hotel-search-response.maper.js.map