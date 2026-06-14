"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const database_1 = require("../../database");
let UsersService = class UsersService {
    async findOne(name) {
        const client = await (0, database_1.getDbClient)();
        try {
            const { rows } = await client.query('SELECT id, name, email, password FROM users WHERE name = $1', [name]);
            return rows[0];
        }
        finally {
            client.release();
        }
    }
    async createOne({ name, email, password }) {
        const client = await (0, database_1.getDbClient)();
        const id = (0, node_crypto_1.randomUUID)();
        try {
            const { rows } = await client.query(`
          INSERT INTO users (id, name, email, password)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (name) DO UPDATE SET
            email = COALESCE(EXCLUDED.email, users.email),
            password = EXCLUDED.password
          RETURNING id, name, email, password
        `, [id, name, email !== null && email !== void 0 ? email : null, password]);
            return rows[0];
        }
        finally {
            client.release();
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)()
], UsersService);
//# sourceMappingURL=users.service.js.map