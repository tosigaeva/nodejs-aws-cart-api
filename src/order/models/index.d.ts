import { Address, OrderStatus, Payment } from '../type';
export type Order = {
    id?: string;
    userId: string;
    cartId: string;
    payment: Payment;
    delivery: Address;
    comments: string;
    status: OrderStatus;
    total: number;
    items?: Array<{
        productId: string;
        count: number;
    }>;
    statusHistory: Array<{
        status: OrderStatus;
        timestamp: number;
        comment: string;
    }>;
};
