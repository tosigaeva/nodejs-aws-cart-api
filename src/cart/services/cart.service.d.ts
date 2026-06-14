import { PoolClient } from 'pg';
import { Cart } from '../models';
import { PutCartPayload } from 'src/order/type';
export declare class CartService {
    private getClient;
    private mapCart;
    private findByUserIdWithClient;
    findByUserId(userId: string): Promise<Cart>;
    private createByUserIdWithClient;
    createByUserId(user_id: string): Promise<Cart>;
    findOrCreateByUserId(userId: string): Promise<Cart>;
    updateByUserId(userId: string, payload: PutCartPayload): Promise<Cart>;
    removeByUserId(userId: string): Promise<void>;
    checkoutByUserId(userId: string, createOrder: (client: PoolClient, cart: Cart) => Promise<unknown>): Promise<unknown>;
}
