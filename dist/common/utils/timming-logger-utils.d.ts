export declare function timeExecution<T>(label: string, fn: () => Promise<T>, logger: {
    debug: (msg: string) => void;
    error: (msg: string, trace?: string) => void;
}): Promise<T>;
