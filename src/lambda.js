"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const serverless_express_1 = require("@codegenie/serverless-express");
const bootstrap_1 = require("./bootstrap");
let cachedHandler;
const handler = async (event, context, callback) => {
    if (!cachedHandler) {
        const app = await (0, bootstrap_1.createNestApp)();
        await app.init();
        cachedHandler = (0, serverless_express_1.configure)({
            app: app.getHttpAdapter().getInstance(),
        });
    }
    return cachedHandler(event, context, callback);
};
exports.handler = handler;
//# sourceMappingURL=lambda.js.map