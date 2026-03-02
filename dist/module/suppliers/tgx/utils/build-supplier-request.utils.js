"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSupplierSearchRequest = void 0;
const buildSupplierSearchRequest = (searchCriteria, hotelCodes, supplierConfigDocs, supplierConfig, supplierCredentialsDocs) => {
    const roomList = Array.isArray(searchCriteria?.Rooms?.Room)
        ? searchCriteria?.Rooms?.Room
        : [searchCriteria?.Rooms?.Room];
    const paxString = roomList
        .map(room => {
        const adults = Number(room?.Occupancy?.NoAdults ?? 0);
        let childAgesList = [];
        if (room?.Occupancy?.ChildAges?.ChildAge) {
            childAgesList = Array.isArray(room?.Occupancy?.ChildAges?.ChildAge)
                ? room?.Occupancy?.ChildAges?.ChildAge
                : [room?.Occupancy?.ChildAges?.ChildAge];
        }
        const adultPaxes = Array(adults).fill(`{age:30}`).join(',');
        const childPaxes = childAgesList?.map(age => `{age:${age}}`).join(',');
        return `{paxes:[${[adultPaxes, childPaxes].filter(Boolean).join(',')}]}`;
    })
        .join(',');
    const quotedHotelCodes = hotelCodes.map(code => `"${code}"`).join(',');
    const accessCodes = Array.isArray(supplierConfig?.SupplierID) ? supplierConfig?.SupplierID : [supplierConfig?.SupplierID];
    const quotedAccessCodes = accessCodes?.map(code => `${code}`).join(',');
    const nationality = searchCriteria?.Stay?.Nationality;
    const checkInDate = searchCriteria.Stay.CheckIn;
    const checkOutDate = searchCriteria.Stay.CheckOut;
    const timeout = supplierConfigDocs?.SEARCH_TIMEOUT * 1000;
    const testMode = supplierConfig?.testmode;
    const context = supplierConfig?.Context;
    const currency = supplierConfig?.Currency;
    const lang = supplierConfigDocs?.LANG_CODE;
    const graphqlQuery = `
    query {
      hotelX {
        search(
          criteria: {
            checkIn: "${checkInDate}",
            checkOut: "${checkOutDate}",
            hotels: [${quotedHotelCodes}],
            occupancies: [${paxString}],
            language: "${lang}",
            market: "${nationality}",
            nationality: "${nationality}",
            currency: "${currency}"
          },
          settings: {
            client : "${supplierCredentialsDocs?.CLIENT}",
            testMode: ${testMode},
            context: "${context}",
            timeout: ${timeout},
            auditTransactions: false,
            businessRules: { businessRulesType: CHEAPER_AMOUNT },
            plugins: [
              {
                step: RESPONSE,
                pluginsType: {
                  type: PRE_STEP,
                  name: "cheapest_price",
                  parameters: [
                    { key: "primaryKey", value: "hotel" },
                    { key: "optionsPerKey", value: "1" }
                  ]
                }
              }
            ]
          },
          filterSearch: {
            access: { includes: [${quotedAccessCodes}] }
          }
        ) {
          errors { code type description }
          warnings { code type description }
          options {
            id
            accessCode
            supplierCode
            market
            hotelCode
            hotelName
            boardCode
            paymentType
            status
            rooms {
              occupancyRefId
              code
              description
              refundable
              units
              roomPrice {
                price {
                  currency
                  binding
                  net
                  gross
                }
              }
            }
            price {
              currency
              binding
              net
              gross
            }
          }
        }
      }
    }
  `.replace(/\s+/g, ' ').trim();
    return {
        query: graphqlQuery
    };
};
exports.buildSupplierSearchRequest = buildSupplierSearchRequest;
//# sourceMappingURL=build-supplier-request.utils.js.map