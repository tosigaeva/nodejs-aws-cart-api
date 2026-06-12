"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const pg_1 = require("pg");
const models_1 = require("../models");
let CartService = class CartService {
    constructor() {
        var _a;
        this.pool = new pg_1.Pool({
            host: process.env.DB_HOST,
            port: Number((_a = process.env.DB_PORT) !== null && _a !== void 0 ? _a : 5432),
            database: process.env.DB_NAME,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
        });
    }
    assertDatabaseConfig() {
        const requiredVariables = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
        const missingVariables = requiredVariables.filter((key) => !process.env[key]);
        if (missingVariables.length > 0) {
            throw new Error(`Missing database configuration: ${missingVariables.join(', ')}`);
        }
    }
    async getClient() {
        this.assertDatabaseConfig();
        return this.pool.connect();
    }
    mapCart(rows) {
        if (rows.length === 0) {
            return null;
        }
        const [cart] = rows;
        return {
            id: cart.id,
            user_id: cart.user_id,
            created_at: new Date(cart.created_at).getTime(),
            updated_at: new Date(cart.updated_at).getTime(),
            status: cart.status,
            items: rows
                .filter((row) => row.product_id)
                .map((row) => {
                var _a, _b, _c;
                return ({
                    product: {
                        id: row.product_id,
                        title: (_a = row.product_title) !== null && _a !== void 0 ? _a : row.product_id,
                        description: (_b = row.product_description) !== null && _b !== void 0 ? _b : '',
                        price: Number((_c = row.product_price) !== null && _c !== void 0 ? _c : 0),
                    },
                    count: Number(row.count),
                });
            }),
        };
    }
    async findByUserIdWithClient(client, userId) {
        const { rows } = await client.query(`
        SELECT
          c.id,
          c.user_id,
          c.created_at,
          c.updated_at,
          c.status,
          ci.product_id,
          ci.count,
          ci.product_title,
          ci.product_description,
          ci.product_price
        FROM carts c
        LEFT JOIN cart_items ci ON ci.cart_id = c.id
        WHERE c.user_id = $1 AND c.status = $2
        ORDER BY c.updated_at DESC
      `, [userId, models_1.CartStatuses.OPEN]);
        return this.mapCart(rows);
    }
    async findByUserId(userId) {
        const client = await this.getClient();
        try {
            return this.findByUserIdWithClient(client, userId);
        }
        finally {
            client.release();
        }
    }
    async createByUserIdWithClient(client, user_id) {
        const id = (0, node_crypto_1.randomUUID)();
        const timestamp = new Date();
        await client.query(`
        INSERT INTO carts (id, user_id, created_at, updated_at, status)
        VALUES ($1, $2, $3, $3, $4)
      `, [id, user_id, timestamp, models_1.CartStatuses.OPEN]);
        return {
            id,
            user_id,
            created_at: timestamp.getTime(),
            updated_at: timestamp.getTime(),
            status: models_1.CartStatuses.OPEN,
            items: [],
        };
    }
    async createByUserId(user_id) {
        const client = await this.getClient();
        try {
            return this.createByUserIdWithClient(client, user_id);
        }
        finally {
            client.release();
        }
    }
    async findOrCreateByUserId(userId) {
        const client = await this.getClient();
        try {
            const userCart = await this.findByUserIdWithClient(client, userId);
            if (userCart) {
                return userCart;
            }
            return this.createByUserIdWithClient(client, userId);
        }
        finally {
            client.release();
        }
    }
    async updateByUserId(userId, payload) {
        var _a;
        const client = await this.getClient();
        try {
            await client.query('BEGIN');
            const userCart = (_a = (await this.findByUserIdWithClient(client, userId))) !== null && _a !== void 0 ? _a : await this.createByUserIdWithClient(client, userId);
            if (payload.count === 0) {
                await client.query('DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2', [userCart.id, payload.product.id]);
            }
            else {
                await client.query(`
            INSERT INTO cart_items (
              cart_id,
              product_id,
              count,
              product_title,
              product_description,
              product_price
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (cart_id, product_id)
            DO UPDATE SET
              count = EXCLUDED.count,
              product_title = EXCLUDED.product_title,
              product_description = EXCLUDED.product_description,
              product_price = EXCLUDED.product_price
          `, [
                    userCart.id,
                    payload.product.id,
                    payload.count,
                    payload.product.title,
                    payload.product.description,
                    payload.product.price,
                ]);
            }
            await client.query('UPDATE carts SET updated_at = $1 WHERE id = $2', [new Date(), userCart.id]);
            await client.query('COMMIT');
            return this.findByUserIdWithClient(client, userId);
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async removeByUserId(userId) {
        const client = await this.getClient();
        try {
            await client.query('DELETE FROM carts WHERE user_id = $1 AND status = $2', [userId, models_1.CartStatuses.OPEN]);
        }
        finally {
            client.release();
        }
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)()
], CartService);
//# sourceMappingURL=cart.service.js.map