"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierSearchRequest = void 0;
const buildSupplierSearchRequest = (url, searchCriteria, hotelCodes, supplierConfig, langCode) => {
    const childAges = [];
    const currency = supplierConfig.Currency;
    const rooms = searchCriteria?.Rooms?.Room;
    const roomArray = Array.isArray(rooms) ? rooms : [rooms];
    for (const room of roomArray) {
        const childAgeElements = room?.Occupancy?.ChildAges?.ChildAge;
        if (childAgeElements) {
            if (Array.isArray(childAgeElements)) {
                childAges.push(...childAgeElements);
            }
            else {
                childAges.push(childAgeElements);
            }
        }
    }
    const joinedChildAges = childAges.join(",");
    const propertyIds = hotelCodes.join(",");
    const checkInDate = searchCriteria?.Stay?.CheckIn;
    const checkOutDate = searchCriteria?.Stay?.CheckOut;
    const numberOfRooms = roomArray.length ?? 0;
    const numberOfChildren = roomArray.reduce((sum, room) => {
        return sum + (parseInt(room.Occupancy?.NoChildren) ?? 0);
    }, 0);
    const numberOfAdults = roomArray.reduce((sum, room) => {
        return sum + (parseInt(room.Occupancy?.NoAdults) ?? 0);
    }, 0);
    const userNationality = searchCriteria.Stay.Nationality;
    const isExtended = supplierConfig?.IsExtended || false;
    const supplierUrl = url +
        "?" +
        "propertyIds=" +
        propertyIds +
        "&checkInDate=" +
        checkInDate +
        "&checkOutDate=" +
        checkOutDate +
        "&numRooms=" +
        numberOfRooms +
        "&numAdults=" +
        numberOfAdults +
        "&numChildren=" +
        numberOfChildren +
        "&childrenAges=" +
        joinedChildAges +
        "&displayCurrency=" +
        currency +
        "&language=" +
        langCode +
        "&userNationality=" +
        userNationality +
        "&isExtended=" +
        isExtended +
        "";
    return supplierUrl;
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map