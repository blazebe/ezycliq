"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierSearchRequest = void 0;
const buildSupplierSearchRequest = (searchCriteria, hotelCodes, supplierConfig, configValuesForSupplierRequest) => {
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
            Adults: adults,
            Children: children,
            ChildrenAges: children > 0 ? childAges.slice(0, children) : []
        };
    });
    return {
        CheckIn: searchCriteria.Stay.CheckIn,
        CheckOut: searchCriteria.Stay.CheckOut,
        HotelCodes: hotelCodes.join(','),
        GuestNationality: searchCriteria.Stay.Nationality,
        PaxRooms: roomsInfo,
        ResponseTime: configValuesForSupplierRequest?.ResponseTime,
        IsDetailedResponse: configValuesForSupplierRequest?.IsDetailedResponse,
    };
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map