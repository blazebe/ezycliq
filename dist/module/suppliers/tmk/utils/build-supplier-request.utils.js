"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierCancellationRequest = exports.buildSupplierBookingRequest = exports.buildSupplierPreBookRequest = exports.buildSupplierReviewRequest = exports.buildSupplierSearchRequest = void 0;
const formatDate = (dateStr) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const date = new Date(dateStr);
    if (isNaN(date.getTime()))
        return null;
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
};
const buildSupplierSearchRequest = (searchCriteria, hotelCodes, langCode) => {
    const roomList = Array.isArray(searchCriteria.Rooms.Room) ? searchCriteria.Rooms.Room : [searchCriteria.Rooms.Room];
    const roomsInfo = roomList.map((room, index) => {
        const adults = Number(room.Occupancy.NoAdults ?? 0);
        const children = Number(room.Occupancy.NoChildren ?? 0);
        let childAgesList = room.Occupancy.ChildAges?.ChildAge;
        const childAges = Array.isArray(childAgesList)
            ? childAgesList.map(Number)
            : childAgesList !== undefined
                ? [Number(childAgesList)]
                : [];
        return {
            Room: index + 1,
            adult: adults,
            child: children,
            childAge: children > 0 ? childAges.slice(0, children) : [],
        };
    });
    return {
        checkinDate: formatDate(searchCriteria.Stay.CheckIn),
        checkoutDate: formatDate(searchCriteria.Stay.CheckOut),
        hotelIds: hotelCodes,
        nationality: searchCriteria.Stay.Nationality,
        searchRooms: roomsInfo,
        langCode,
    };
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
const buildSupplierReviewRequest = (searchCriteria, hotelCode, supplierConfigDocs) => {
    const roomList = Array.isArray(searchCriteria.Rooms.Room) ? searchCriteria.Rooms.Room : [searchCriteria.Rooms.Room];
    const roomsInfo = roomList.map((room, index) => {
        const adults = Number(room.Occupancy.NoAdults ?? 0);
        const children = Number(room.Occupancy.NoChildren ?? 0);
        let childAgesList = room.Occupancy.ChildAges?.ChildAge;
        const childAges = Array.isArray(childAgesList)
            ? childAgesList.map(Number)
            : childAgesList !== undefined
                ? [Number(childAgesList)]
                : [];
        return {
            Room: index + 1,
            adult: adults,
            child: children,
            childAge: children > 0 ? childAges.slice(0, children) : [],
        };
    });
    return {
        checkinDate: formatDate(searchCriteria.Stay.CheckIn),
        checkoutDate: formatDate(searchCriteria.Stay.CheckOut),
        hotelCode,
        nationality: searchCriteria.Stay.Nationality,
        searchRooms: roomsInfo,
        langCode: supplierConfigDocs?.LANG_CODE,
        Session_Id: searchCriteria?.Supplier?.bookingInfo?.session_Id || "",
        Currency: searchCriteria.Supplier.Credentials.Currency,
        includeStaticData: supplierConfigDocs?.INCLUDE_STATIC_DATA
    };
};
exports.buildSupplierReviewRequest = buildSupplierReviewRequest;
const buildSupplierPreBookRequest = (searchCriteria, hotelCode) => {
    return {
        hotelCode,
        sid: searchCriteria?.Supplier?.bookingInfo?.session_Id,
        rate: [{
                rateGroupKey: searchCriteria?.Supplier?.bookingInfo?.rateGroupKey
            }]
    };
};
exports.buildSupplierPreBookRequest = buildSupplierPreBookRequest;
const buildSupplierBookingRequest = (searchCriteria, paymentMode) => {
    const roomList = Array.isArray(searchCriteria.Rooms.Room)
        ? searchCriteria.Rooms.Room
        : [searchCriteria.Rooms.Room];
    const pax = [];
    let globalGuestOrder = 1;
    roomList.forEach((room, roomIndex) => {
        const adults = Array.isArray(room.Occupancy.Adult)
            ? room.Occupancy.Adult
            : room.Occupancy.Adult
                ? [room.Occupancy.Adult]
                : [];
        const children = Array.isArray(room.Occupancy.Child)
            ? room.Occupancy.Child
            : room.Occupancy.Child
                ? [room.Occupancy.Child]
                : [];
        adults.forEach((adult, adultIndex) => {
            pax.push({
                Title: adult.Title || "",
                PassengerType: "adult",
                FirstName: adult.FirstName || "",
                LastName: adult.LastName || "",
                Nationality: searchCriteria.Stay?.Nationality || "",
                ContactCode: adult?.ContactCode || "",
                ContactNumber: adult?.ContactNumber || "",
                EmailId: adult.Email || "",
                Order: globalGuestOrder++,
                Age: null,
                RoomId: roomIndex + 1,
                LeadGuest: pax?.length === 0,
                UserId: adult?.BookingDocument?.DocumentNumber || ""
            });
        });
        children.forEach((child, childIndex) => {
            pax.push({
                Title: child.Title || "",
                PassengerType: "child",
                FirstName: child.FirstName || "",
                LastName: child.LastName || "",
                Nationality: searchCriteria.Stay?.Nationality || "",
                ContactCode: child?.ContactCode || "",
                ContactNumber: child?.ContactNumber || "",
                EmailId: child.Email || "",
                Order: globalGuestOrder++,
                Age: child.Age !== undefined ? child.Age : null,
                RoomId: roomIndex + 1,
                LeadGuest: false,
                UserId: child?.BookingDocument?.DocumentNumber || ""
            });
        });
    });
    return {
        Pax: pax,
        Sid: searchCriteria?.Supplier?.bookingInfo?.session_Id,
        Rate: [
            {
                RateGroupKey: searchCriteria?.Supplier?.bookingInfo?.rateGroupKey
            }
        ],
        SpecialRequest: searchCriteria?.Supplier?.bookingInfo?.SpecialRequest || "",
        PaymentMode: paymentMode
    };
};
exports.buildSupplierBookingRequest = buildSupplierBookingRequest;
const buildSupplierCancellationRequest = (searchCriteria) => {
    return {
        booking_id: searchCriteria?.Supplier?.bookingInfo?.bookingNumber,
        cancellation_flag: searchCriteria?.Supplier?.bookingInfo?.CancellationFlag ? searchCriteria?.Supplier?.bookingInfo?.CancellationFlag : "cancel",
        Sid: searchCriteria?.Supplier?.bookingInfo?.session_Id || "",
        reason_code: searchCriteria?.Supplier?.bookingInfo?.CancellationReasonCode || "",
        cancellation_comments: searchCriteria?.Supplier?.bookingInfo?.CancellationComment || "",
        Key: searchCriteria?.Supplier?.bookingInfo?.CancellationKey || "",
        Amount: "0",
        selectKey: null
    };
};
exports.buildSupplierCancellationRequest = buildSupplierCancellationRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map