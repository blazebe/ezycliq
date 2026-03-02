"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifySearchCriteria = void 0;
const daysBetween = (date1, date2) => {
    return Math.floor((date2.getTime() - date1.getTime()) / (1000 * 60 * 60 * 24));
};
const verifySearchCriteria = (searchCriteria) => {
    const checkInStr = searchCriteria?.Stay?.CheckIn;
    const checkOutStr = searchCriteria?.Stay?.CheckOut;
    const checkIn = new Date(checkInStr);
    const checkOut = new Date(checkOutStr);
    const now = new Date();
    if (daysBetween(checkIn, checkOut) > 30) {
        return "Check-out date must be within 30 days from check-in date.";
    }
    if (daysBetween(now, checkIn) > 730) {
        return "Check-in date must be within 730 days from today.";
    }
    const rooms = Array.isArray(searchCriteria.Rooms?.Room)
        ? searchCriteria.Rooms.Room
        : [];
    if (rooms.length < 1 || rooms.length > 9) {
        return "Number of rooms must be between 1 and 9.";
    }
    for (let i = 0; i < rooms.length; i++) {
        const occupancy = rooms[i].Occupancy;
        const adults = Number(occupancy.NoAdults);
        const children = Number(occupancy.NoChildren);
        const childAges = occupancy.ChildAges?.ChildAge ?? [];
        if (isNaN(adults) || adults < 1 || adults > 6) {
            return `Room ${i + 1}: Number of adults must be between 1 and 6.`;
        }
        if (children !== childAges.length) {
            return `Room ${i + 1}: Number of children does not match provided child ages.`;
        }
        if (children > 4) {
            return `Room ${i + 1}: Number of children cannot exceed 4.`;
        }
        if (adults + children > 6) {
            return `Room ${i + 1}: Total guests (adults + children) cannot exceed 6.`;
        }
        for (let j = 0; j < childAges.length; j++) {
            const age = Number(childAges[j]);
            if (isNaN(age) || age < 0 || age > 17) {
                return `Room ${i + 1}: Child ${j + 1} age (${childAges[j]}) must be between 0 and 17.`;
            }
        }
    }
    return true;
};
exports.verifySearchCriteria = verifySearchCriteria;
//# sourceMappingURL=verify-search-criteria.utils.js.map