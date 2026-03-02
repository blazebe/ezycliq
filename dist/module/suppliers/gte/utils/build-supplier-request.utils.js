"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierSearchRequest = void 0;
const buildSupplierSearchRequest = (searchCriteria, hotelCodes, currency, nightPrice) => {
    const roomList = Array.isArray(searchCriteria.Rooms.Room)
        ? searchCriteria.Rooms.Room
        : [searchCriteria.Rooms.Room];
    const rooms = roomList.map((room) => {
        const adults = Number(room.Occupancy.NoAdults ?? 0);
        const childrenCount = Number(room.Occupancy.NoChildren ?? 0);
        const childAgesList = Array.isArray(room.Occupancy.ChildAges?.ChildAge)
            ? room.Occupancy.ChildAges.ChildAge
            : [room.Occupancy.ChildAges?.ChildAge];
        const childrenAges = childrenCount > 0 && childAgesList ? childAgesList.map(Number) : [];
        return { adults, children: childrenAges };
    });
    return {
        hotel_codes: hotelCodes.map(Number),
        preferences: {
            nationality: searchCriteria.Stay.Nationality,
            checkin: searchCriteria.Stay.CheckIn,
            currency,
            nights: Number(searchCriteria.Stay.Nights ?? 0),
            nightly_price: nightPrice,
        },
        rooms,
    };
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map