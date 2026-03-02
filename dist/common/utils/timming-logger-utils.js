"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.timeExecution = timeExecution;
async function timeExecution(label, fn, logger) {
    const start = Date.now();
    logger.debug(`${label}:- Started at ${new Date(start).toISOString()}`);
    try {
        const result = await fn();
        const finished = Date.now();
        const duration = finished - start;
        logger.debug(`${label}:- Time taken: ${duration} ms`);
        logger.debug(`${label}:- Finished at ${new Date(finished).toISOString()}`);
        return result;
    }
    catch (error) {
        const finished = Date.now();
        const duration = finished - start;
        logger.debug(`${label}:- Time taken: ${duration} ms`);
        logger.debug(`${label}:- Finished at ${new Date(finished).toISOString()}`);
        logger.error(`${label}:- Request failed with error: ${error.stack}`);
        throw error;
    }
}
//# sourceMappingURL=timming-logger-utils.js.map