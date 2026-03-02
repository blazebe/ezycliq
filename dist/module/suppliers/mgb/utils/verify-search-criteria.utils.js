"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSearchTarget = exports.verifySearchCriteria = void 0;
const verifySearchCriteria = (searchCriteria) => {
    const errors = [];
    const { Rooms } = searchCriteria || {};
    if (!Rooms || !Rooms.Room) {
        errors.push("Rooms information is required.");
    }
    else {
        const roomData = Rooms.Room;
        const roomList = Array.isArray(roomData) ? roomData : [roomData];
        if (roomList.length > 10) {
            errors.push("Maximum 10 rooms can be searched in a single request.");
        }
        for (let i = 0; i < roomList.length; i++) {
            const room = roomList[i];
            const roomIndex = i + 1;
            const occupancy = room.Occupancy || {};
            const noOfAdults = Number(occupancy.NoAdults ?? 0);
            if (isNaN(noOfAdults) || noOfAdults < 1 || noOfAdults > 8) {
                errors.push(`Room ${roomIndex}: Number of adults must be between 1 and 8.`);
            }
            const noOfChildren = Number(occupancy.NoChildren ?? 0);
            if (isNaN(noOfChildren) || noOfChildren < 0 || noOfChildren > 2) {
                errors.push(`Room ${roomIndex}: Number of children must be between 0 and 2.`);
            }
            const childAgesRaw = occupancy.ChildAges?.ChildAge;
            const childAges = Array.isArray(childAgesRaw)
                ? childAgesRaw.map(Number)
                : childAgesRaw !== undefined
                    ? [Number(childAgesRaw)]
                    : [];
            if (childAges.length !== noOfChildren) {
                errors.push(`Room ${roomIndex}: Number of children (${noOfChildren}) does not match number of child ages provided (${childAges.length}).`);
            }
            childAges.forEach((age, j) => {
                if (isNaN(age) || age < 0 || age > 18) {
                    errors.push(`Room ${roomIndex}: Child ${j + 1} age (${age}) must be between 0 and 18.`);
                }
            });
        }
    }
    if (errors.length === 0) {
        return true;
    }
    return errors.join(" | ");
};
exports.verifySearchCriteria = verifySearchCriteria;
const getSearchTarget = (searchCriteria, loggerService) => {
    const hotelCodes = searchCriteria?.Supplier?.HotelCodes || [];
    const cityCodes = searchCriteria?.Supplier?.CityCodes || [];
    if (hotelCodes.length > 0) {
        loggerService.log(`Building SearchRequest by HotelCodes: ${hotelCodes.join(',')}`);
        return { type: 'HOTEL', codes: hotelCodes };
    }
    if (cityCodes.length > 0) {
        loggerService.log(`Building SearchRequest by CityCodes: ${cityCodes.join(',')}`);
        return { type: 'CITY', codes: cityCodes };
    }
    loggerService.warn('Missing both HotelCodes and CityCodes in Search Request.');
    return null;
};
exports.getSearchTarget = getSearchTarget;
//# sourceMappingURL=verify-search-criteria.utils.js.map