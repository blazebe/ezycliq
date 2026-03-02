export declare const verifySearchCriteria: (searchCriteria: any) => true | string;
export declare const getSearchTarget: (searchCriteria: any, loggerService: any) => {
    type: "HOTEL" | "CITY";
    codes: string[];
} | null;
