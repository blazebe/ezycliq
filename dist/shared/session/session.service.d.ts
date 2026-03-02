export declare class SessionService {
    private readonly logger;
    runWithSession(req: any, callback: () => void): void;
    getCurrentSession(): string | undefined;
}
