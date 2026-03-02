"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierSearchRequest = void 0;
const buildSupplierSearchRequest = (searchCriteria, searchRequestType, supplierCredentialsDocs, language, currency) => {
    const roomList = Array.isArray(searchCriteria.Rooms.Room) ? searchCriteria.Rooms.Room : [searchCriteria.Rooms.Room];
    const requestType = searchRequestType.type == "CITY"
        ? { City: searchRequestType?.codes[0], Hotels: { Code: [] } }
        : { City: searchCriteria.Supplier.CityCodes[0] || "", Hotels: { Code: searchRequestType.codes } };
    const transformedRooms = roomList.map((room, index) => {
        const adults = room?.Occupancy?.NoAdults;
        const childrenCount = Number(room?.Occupancy?.NoChildren);
        const roomData = {
            RoomNo: index + 1,
            NoOfAdults: adults,
            NoOfChild: String(childrenCount),
            ExtraBed: Number(adults) > 2 || childrenCount > 0 ? true : false
        };
        const childAgesList = childrenCount > 0
            ? Array.isArray(room.Occupancy?.ChildAges?.ChildAge)
                ? room.Occupancy.ChildAges.ChildAge
                : room.Occupancy?.ChildAges?.ChildAge
                    ? [room.Occupancy.ChildAges.ChildAge]
                    : []
            : [];
        if (childrenCount > 0 && childAgesList.length > 0) {
            childAgesList.forEach((age, i) => {
                roomData[`Child${i + 1}Age`] = String(age);
            });
        }
        return roomData;
    });
    const supplierRequest = {
        Login: {
            AgencyCode: supplierCredentialsDocs?.AGENCY_CODE,
            Username: supplierCredentialsDocs?.USERNAME,
            Password: supplierCredentialsDocs?.PASSWORD,
        },
        Nationality: searchCriteria?.Stay?.Nationality,
        Country: searchCriteria?.Supplier?.CountryCode,
        CheckIn: searchCriteria?.Stay?.CheckIn,
        CheckOut: searchCriteria?.Stay?.CheckOut,
        Rooms: {
            Room: transformedRooms,
        },
        Currency: currency,
        Language: language,
        AvailFlag: true,
        MaxNoOfHotel: "",
        DetailLevel: "Basic",
        ...requestType
    };
    return supplierRequest;
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map