"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifySearchCriteria = void 0;
const verifySearchCriteria = (searchCriteria) => {
    const roomData = searchCriteria?.Rooms?.Room;
    const roomList = Array.isArray(roomData) ? roomData : [roomData];
    if (roomList.length < 1 || roomList.length > 6) {
        return "Number of rooms must be between 1 and 6.";
    }
    for (let i = 0; i < roomList.length; i++) {
        const room = roomList[i];
        const adults = Number(room.Occupancy?.NoAdults ?? 0);
        const children = Number(room.Occupancy?.NoChildren ?? 0);
        if (isNaN(adults) || adults < 1 || adults > 6) {
            return `Room ${i + 1}: Number of adults must be between 1 and 6.`;
        }
        if (isNaN(children) || children < 0 || children > 4) {
            return `Room ${i + 1}: Number of children must be between 0 and 4.`;
        }
        const childAgesRaw = room.Occupancy?.ChildAges?.ChildAge;
        const childAges = Array.isArray(childAgesRaw)
            ? childAgesRaw.map(Number)
            : childAgesRaw !== undefined
                ? [Number(childAgesRaw)]
                : [];
        if (children !== childAges.length) {
            return `Room ${i + 1}: Number of children (${children}) does not match number of child ages provided (${childAges.length}).`;
        }
        for (let j = 0; j < childAges.length; j++) {
            const age = childAges[j];
            if (isNaN(age) || age < 0 || age > 18) {
                return `Room ${i + 1}: Child ${j + 1} age (${age}) must be between 0 and 18.`;
            }
        }
    }
    return true;
};
exports.verifySearchCriteria = verifySearchCriteria;
//# sourceMappingURL=verify-search-criteria.utils.js.map