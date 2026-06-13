import { Test, TestingModule } from '@nestjs/testing';
import { CartController } from './cart.controller';
import { OrderModule } from '../order/order.module';
import { CartService } from './services';

jest.mock('@nestjs/jwt', () => ({
  JwtModule: {
    register: jest.fn(() => ({})),
  },
  JwtService: jest.fn().mockImplementation(() => ({
    sign: jest.fn(() => 'test-token'),
  })),
}));

describe('CartController', () => {
  let controller: CartController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartController],
      providers: [CartService],
      imports: [OrderModule],
    }).compile();

    controller = module.get<CartController>(CartController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
