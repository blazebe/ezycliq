"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierSearchRequest = void 0;
const buildSupplierSearchRequest = (searchCriteria, hotelCodes, supplierConfig, languageCode) => {
    const roomList = Array.isArray(searchCriteria.Rooms.Room)
        ? searchCriteria.Rooms.Room
        : [searchCriteria.Rooms.Room];
    const roomsInfo = roomList.map((room) => {
        const adults = Number(room.Occupancy.NoAdults ?? 0);
        const children = Number(room.Occupancy.NoChildren ?? 0);
        let childAgesList = room.Occupancy.ChildAges?.ChildAge;
        const childAges = Array.isArray(childAgesList)
            ? childAgesList.map(Number)
            : childAgesList !== undefined
                ? [Number(childAgesList)]
                : [];
        return {
            adults,
            children: children > 0 ? childAges.slice(0, children) : []
        };
    });
    return {
        checkin: searchCriteria.Stay.CheckIn,
        checkout: searchCriteria.Stay.CheckOut,
        residency: searchCriteria.Stay.Nationality,
        language: languageCode,
        guests: roomsInfo,
        ids: hotelCodes,
        currency: supplierConfig.Currency,
    };
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map