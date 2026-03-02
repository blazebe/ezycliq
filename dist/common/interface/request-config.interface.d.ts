import { Method } from 'axios';
export interface IRequestConfig {
    url: string;
    method: Method;
    data?: object | string;
    timeout?: number;
    headers?: Record<string, string>;
    signal?: AbortSignal;
}
