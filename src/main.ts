import { ConfigService } from '@nestjs/config';
import { createNestApp } from './bootstrap';

async function bootstrap() {
  const app = await createNestApp();
  const configService = app.get(ConfigService);
  const port = configService.get('APP_PORT') || process.env.PORT || 4000;

  await app.listen(port, () => {
    console.log('App is running on %s port', port);
  });
}
bootstrap();
