"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLinkedAbortController = createLinkedAbortController;
function createLinkedAbortController(parentSignal) {
    const controller = new AbortController();
    if (parentSignal.aborted) {
        controller.abort();
    }
    else {
        const onAbort = () => controller.abort();
        parentSignal.addEventListener('abort', onAbort, { once: true });
        controller.signal.addEventListener('abort', () => {
            parentSignal.removeEventListener('abort', onAbort);
        });
    }
    return controller;
}
//# sourceMappingURL=abort-utils.js.map