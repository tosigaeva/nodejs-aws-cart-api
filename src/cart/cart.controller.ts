import {
  Controller,
  Get,
  Delete,
  Put,
  Body,
  Req,
  UseGuards,
  HttpStatus,
  HttpCode,
  BadRequestException,
  Inject,
  Param,
} from '@nestjs/common';
import { BasicAuthGuard } from '../auth';
import { Order, OrderService } from '../order';
import { AppRequest, getUserIdFromRequest } from '../shared';
import { calculateCartTotal } from './models-rules';
import { CartService } from './services';
import { CartItem } from './models';
import { CreateOrderDto, PutCartPayload } from 'src/order/type';

@Controller('api/profile/cart')
export class CartController {
  constructor(
    @Inject(CartService) private cartService: CartService,
    @Inject(OrderService) private orderService: OrderService,
  ) {}

  // @UseGuards(JwtAuthGuard)
  @UseGuards(BasicAuthGuard)
  @Get()
  async findUserCart(@Req() req: AppRequest): Promise<CartItem[]> {
    const cart = await this.cartService.findOrCreateByUserId(
      getUserIdFromRequest(req),
    );

    return cart.items;
  }

  // @UseGuards(JwtAuthGuard)
  @UseGuards(BasicAuthGuard)
  @Put()
  updateUserCart(
    @Req() req: AppRequest,
    @Body() body: PutCartPayload,
  ): Promise<CartItem[]> {
    // TODO: validate body payload...
    return this.cartService.updateByUserId(
      getUserIdFromRequest(req),
      body,
    ).then((cart) => cart.items);
  }

  // @UseGuards(JwtAuthGuard)
  @UseGuards(BasicAuthGuard)
  @Delete()
  @HttpCode(HttpStatus.OK)
  async clearUserCart(@Req() req: AppRequest) {
    await this.cartService.removeByUserId(getUserIdFromRequest(req));
  }

  // @UseGuards(JwtAuthGuard)
  @UseGuards(BasicAuthGuard)
  @Put('order')
  async checkout(@Req() req: AppRequest, @Body() body: CreateOrderDto) {
    const userId = getUserIdFromRequest(req);
    const cart = await this.cartService.findByUserId(userId);

    if (!(cart && cart.items.length)) {
      throw new BadRequestException('Cart is empty');
    }

    const order = await this.cartService.checkoutByUserId(userId, (client, userCart) => {
      const { id: cartId, items } = userCart;
      const total = calculateCartTotal(items);

      return this.orderService.create({
        userId,
        cartId,
        items: items.map(({ product, count }) => ({
          productId: product.id,
          count,
        })),
        address: body.address,
        payment: body.payment,
        total,
      }, client);
    });

    if (!order) {
      throw new BadRequestException('Cart is empty');
    }

    return {
      order,
    };
  }

  @UseGuards(BasicAuthGuard)
  @Get('order')
  getOrder(): Promise<Order[]> {
    return this.orderService.getAll();
  }

  @UseGuards(BasicAuthGuard)
  @Get('order/:id')
  getOrderById(@Param('id') id: string): Promise<Order> {
    return this.orderService.findById(id);
  }

  @UseGuards(BasicAuthGuard)
  @Put('order/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() body: { status: string; comment?: string },
  ): Promise<Order> {
    return this.orderService.updateStatus(id, body.status as never, body.comment);
  }

  @UseGuards(BasicAuthGuard)
  @Delete('order/:id')
  @HttpCode(HttpStatus.OK)
  async deleteOrder(@Param('id') id: string) {
    await this.orderService.remove(id);
  }
}
