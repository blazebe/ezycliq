import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SessionService } from 'src/shared/session/session.service';
export declare class SessionIdMiddleware implements NestMiddleware {
    private readonly sessionService;
    private readonly logger;
    constructor(sessionService: SessionService);
    use(req: Request, res: Response, next: NextFunction): void;
}
