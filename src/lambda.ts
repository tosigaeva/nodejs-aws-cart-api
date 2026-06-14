import { Handler } from 'aws-lambda';
import { configure as serverlessExpress } from '@codegenie/serverless-express';
import { createNestApp } from './bootstrap';

let cachedHandler: Handler;

export const handler: Handler = async (event, context, callback) => {
  if (!cachedHandler) {
    const app = await createNestApp();
    await app.init();

    cachedHandler = serverlessExpress({
      app: app.getHttpAdapter().getInstance(),
    });
  }

  return cachedHandler(event, context, callback);
};
