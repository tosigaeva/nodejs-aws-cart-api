"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbPool = void 0;
exports.assertDatabaseConfig = assertDatabaseConfig;
exports.getDbClient = getDbClient;
const pg_1 = require("pg");
exports.dbPool = new pg_1.Pool({
    host: process.env.DB_HOST,
    port: Number((_a = process.env.DB_PORT) !== null && _a !== void 0 ? _a : 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
});
function assertDatabaseConfig() {
    const requiredVariables = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
    const missingVariables = requiredVariables.filter((key) => !process.env[key]);
    if (missingVariables.length > 0) {
        throw new Error(`Missing database configuration: ${missingVariables.join(', ')}`);
    }
}
async function getDbClient() {
    assertDatabaseConfig();
    return exports.dbPool.connect();
}
//# sourceMappingURL=database.js.map