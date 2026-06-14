import { PoolClient } from 'pg';
import { Order } from '../models';
import { CreateOrderPayload } from '../type';
export declare class OrderService {
    private mapOrder;
    getAll(): Promise<Order[]>;
    findById(orderId: string): Promise<Order>;
    create(data: CreateOrderPayload, client?: PoolClient): Promise<Order>;
    update(orderId: string, data: Order): Promise<void>;
}
