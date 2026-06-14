import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PoolClient } from 'pg';
import { getDbClient } from '../../database';
import { Order } from '../models';
import { CreateOrderPayload, OrderStatus } from '../type';

@Injectable()
export class OrderService {
  private mapOrder(row): Order {
    return {
      id: row.id,
      userId: row.user_id,
      cartId: row.cart_id,
      payment: row.payment ?? {},
      delivery: row.delivery ?? {},
      comments: row.comments ?? '',
      status: row.status,
      total: Number(row.total),
      statusHistory: [
        {
          comment: row.comments ?? '',
          status: row.status,
          timestamp: Date.now(),
        },
      ],
    };
  }

  async getAll() {
    const client = await getDbClient();

    try {
      const { rows } = await client.query(
        `
          SELECT id, user_id, cart_id, payment, delivery, comments, status, total
          FROM orders
          ORDER BY id
        `,
      );

      return rows.map((row) => this.mapOrder(row));
    } finally {
      client.release();
    }
  }

  async findById(orderId: string): Promise<Order> {
    const client = await getDbClient();

    try {
      const { rows } = await client.query(
        `
          SELECT id, user_id, cart_id, payment, delivery, comments, status, total
          FROM orders
          WHERE id = $1
        `,
        [orderId],
      );

      return rows[0] ? this.mapOrder(rows[0]) : null;
    } finally {
      client.release();
    }
  }

  async create(data: CreateOrderPayload, client?: PoolClient): Promise<Order> {
    const id = randomUUID() as string;
    const shouldReleaseClient = !client;
    const dbClient = client ?? await getDbClient();
    const comments = data.address?.comment ?? '';

    try {
      const { rows } = await dbClient.query(
        `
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
        `,
        [
          id,
          data.userId,
          data.cartId,
          JSON.stringify(data.payment ?? {}),
          JSON.stringify(data.address ?? {}),
          comments,
          OrderStatus.Open,
          data.total,
        ],
      );

      return {
        ...this.mapOrder(rows[0]),
        items: data.items,
      };
    } finally {
      if (shouldReleaseClient) {
        dbClient.release();
      }
    }
  }

  // TODO add  type
  async update(orderId: string, data: Order) {
    const order = await this.findById(orderId);

    if (!order) {
      throw new Error('Order does not exist.');
    }

    const client = await getDbClient();

    try {
      await client.query(
        `
          UPDATE orders
          SET
            payment = $2,
            delivery = $3,
            comments = $4,
            status = $5,
            total = $6
          WHERE id = $1
        `,
        [
          orderId,
          JSON.stringify(data.payment ?? {}),
          JSON.stringify(data.delivery ?? {}),
          data.comments ?? '',
          data.status,
          data.total,
        ],
      );
    } finally {
      client.release();
    }
  }
}
