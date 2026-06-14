"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const database_1 = require("../../database");
const type_1 = require("../type");
let OrderService = class OrderService {
    mapOrder(row) {
        var _a, _b, _c, _d;
        return {
            id: row.id,
            userId: row.user_id,
            cartId: row.cart_id,
            payment: (_a = row.payment) !== null && _a !== void 0 ? _a : {},
            delivery: (_b = row.delivery) !== null && _b !== void 0 ? _b : {},
            comments: (_c = row.comments) !== null && _c !== void 0 ? _c : '',
            status: row.status,
            total: Number(row.total),
            statusHistory: [
                {
                    comment: (_d = row.comments) !== null && _d !== void 0 ? _d : '',
                    status: row.status,
                    timestamp: Date.now(),
                },
            ],
        };
    }
    async getAll() {
        const client = await (0, database_1.getDbClient)();
        try {
            const { rows } = await client.query(`
          SELECT id, user_id, cart_id, payment, delivery, comments, status, total
          FROM orders
          ORDER BY id
        `);
            return rows.map((row) => this.mapOrder(row));
        }
        finally {
            client.release();
        }
    }
    async findById(orderId) {
        const client = await (0, database_1.getDbClient)();
        try {
            const { rows } = await client.query(`
          SELECT id, user_id, cart_id, payment, delivery, comments, status, total
          FROM orders
          WHERE id = $1
        `, [orderId]);
            return rows[0] ? this.mapOrder(rows[0]) : null;
        }
        finally {
            client.release();
        }
    }
    async create(data, client) {
        var _a, _b, _c, _d;
        const id = (0, node_crypto_1.randomUUID)();
        const shouldReleaseClient = !client;
        const dbClient = client !== null && client !== void 0 ? client : await (0, database_1.getDbClient)();
        const comments = (_b = (_a = data.address) === null || _a === void 0 ? void 0 : _a.comment) !== null && _b !== void 0 ? _b : '';
        try {
            const { rows } = await dbClient.query(`
          INSERT INTO orders (
            id,
            user_id,
            cart_id,
            payment,
            delivery,
            comments,
            status,
            total
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id, user_id, cart_id, payment, delivery, comments, status, total
        `, [
                id,
                data.userId,
                data.cartId,
                JSON.stringify((_c = data.payment) !== null && _c !== void 0 ? _c : {}),
                JSON.stringify((_d = data.address) !== null && _d !== void 0 ? _d : {}),
                comments,
                type_1.OrderStatus.Open,
                data.total,
            ]);
            return Object.assign(Object.assign({}, this.mapOrder(rows[0])), { items: data.items });
        }
        finally {
            if (shouldReleaseClient) {
                dbClient.release();
            }
        }
    }
    async update(orderId, data) {
        var _a, _b, _c;
        const order = await this.findById(orderId);
        if (!order) {
            throw new Error('Order does not exist.');
        }
        const client = await (0, database_1.getDbClient)();
        try {
            await client.query(`
          UPDATE orders
          SET
            payment = $2,
            delivery = $3,
            comments = $4,
            status = $5,
            total = $6
          WHERE id = $1
        `, [
                orderId,
                JSON.stringify((_a = data.payment) !== null && _a !== void 0 ? _a : {}),
                JSON.stringify((_b = data.delivery) !== null && _b !== void 0 ? _b : {}),
                (_c = data.comments) !== null && _c !== void 0 ? _c : '',
                data.status,
                data.total,
            ]);
        }
        finally {
            client.release();
        }
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)()
], OrderService);
//# sourceMappingURL=order.service.js.map