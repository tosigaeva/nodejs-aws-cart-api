"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNestApp = void 0;
const core_1 = require("@nestjs/core");
const helmet_1 = require("helmet");
const app_module_1 = require("./app.module");
const createNestApp = async () => {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: (req, callback) => callback(null, true),
        allowedHeaders: ['Content-Type', 'Authorization'],
        methods: ['GET', 'PUT', 'POST', 'DELETE', 'OPTIONS'],
    });
    app.use((0, helmet_1.default)());
    return app;
};
exports.createNestApp = createNestApp;
//# sourceMappingURL=bootstrap.js.map