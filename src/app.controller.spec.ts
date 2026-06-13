import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AuthService } from './auth';

jest.mock('@nestjs/jwt', () => ({
  JwtModule: {
    register: jest.fn(() => ({})),
  },
  JwtService: jest.fn().mockImplementation(() => ({
    sign: jest.fn(() => 'test-token'),
  })),
}));

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('healthCheck should be truthy', () => {
      expect(appController.healthCheck()).toBeTruthy();
    });
  });
});
