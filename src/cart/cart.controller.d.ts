import { Order, OrderService } from '../order';
import { AppRequest } from '../shared';
import { CartService } from './services';
import { CartItem } from './models';
import { CreateOrderDto, PutCartPayload } from 'src/order/type';
export declare class CartController {
    private cartService;
    private orderService;
    constructor(cartService: CartService, orderService: OrderService);
    findUserCart(req: AppRequest): Promise<CartItem[]>;
    updateUserCart(req: AppRequest, body: PutCartPayload): Promise<CartItem[]>;
    clearUserCart(req: AppRequest): Promise<void>;
    checkout(req: AppRequest, body: CreateOrderDto): Promise<{
        order: unknown;
    }>;
    getOrder(): Promise<Order[]>;
}
