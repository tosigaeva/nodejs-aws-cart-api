import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PoolClient } from 'pg';
import { getDbClient } from '../../database';
import { Cart, CartStatuses } from '../models';
import { PutCartPayload } from 'src/order/type';

@Injectable()
export class CartService {
  private async getClient(): Promise<PoolClient> {
    return getDbClient();
  }

  private mapCart(rows): Cart {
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
        .map((row) => ({
          product: {
            id: row.product_id,
            title: row.product_title ?? row.product_id,
            description: row.product_description ?? '',
            price: Number(row.product_price ?? 0),
          },
          count: Number(row.count),
        })),
    };
  }

  private async findByUserIdWithClient(client: PoolClient, userId: string): Promise<Cart> {
    const { rows } = await client.query(
      `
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
      `,
      [userId, CartStatuses.OPEN],
    );

    return this.mapCart(rows);
  }

  async findByUserId(userId: string): Promise<Cart> {
    const client = await this.getClient();

    try {
      return this.findByUserIdWithClient(client, userId);
    } finally {
      client.release();
    }
  }

  private async createByUserIdWithClient(client: PoolClient, user_id: string): Promise<Cart> {
    const id = randomUUID();
    const timestamp = new Date();

    await client.query(
      `
        INSERT INTO carts (id, user_id, created_at, updated_at, status)
        VALUES ($1, $2, $3, $3, $4)
      `,
      [id, user_id, timestamp, CartStatuses.OPEN],
    );

    return {
      id,
      user_id,
      created_at: timestamp.getTime(),
      updated_at: timestamp.getTime(),
      status: CartStatuses.OPEN,
      items: [],
    };
  }

  async createByUserId(user_id: string): Promise<Cart> {
    const client = await this.getClient();

    try {
      return this.createByUserIdWithClient(client, user_id);
    } finally {
      client.release();
    }
  }

  async findOrCreateByUserId(userId: string): Promise<Cart> {
    const client = await this.getClient();

    try {
      const userCart = await this.findByUserIdWithClient(client, userId);

      if (userCart) {
        return userCart;
      }

      return this.createByUserIdWithClient(client, userId);
    } finally {
      client.release();
    }
  }

  async updateByUserId(userId: string, payload: PutCartPayload): Promise<Cart> {
    const client = await this.getClient();

    try {
      await client.query('BEGIN');
      const userCart = (await this.findByUserIdWithClient(client, userId))
        ?? await this.createByUserIdWithClient(client, userId);

      if (payload.count === 0) {
        await client.query(
          'DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2',
          [userCart.id, payload.product.id],
        );
      } else {
        await client.query(
          `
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
          `,
          [
            userCart.id,
            payload.product.id,
            payload.count,
            payload.product.title,
            payload.product.description,
            payload.product.price,
          ],
        );
      }

      await client.query(
        'UPDATE carts SET updated_at = $1 WHERE id = $2',
        [new Date(), userCart.id],
      );
      await client.query('COMMIT');

      return this.findByUserIdWithClient(client, userId);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async removeByUserId(userId: string): Promise<void> {
    const client = await this.getClient();

    try {
      await client.query(
        'DELETE FROM carts WHERE user_id = $1 AND status = $2',
        [userId, CartStatuses.OPEN],
      );
    } finally {
      client.release();
    }
  }

  async checkoutByUserId(
    userId: string,
    createOrder: (client: PoolClient, cart: Cart) => Promise<unknown>,
  ) {
    const client = await this.getClient();

    try {
      await client.query('BEGIN');
      const cart = await this.findByUserIdWithClient(client, userId);

      if (!(cart && cart.items.length)) {
        await client.query('ROLLBACK');
        return null;
      }

      const order = await createOrder(client, cart);

      await client.query(
        'UPDATE carts SET status = $1, updated_at = $2 WHERE id = $3',
        [CartStatuses.ORDERED, new Date(), cart.id],
      );
      await client.query('COMMIT');

      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
