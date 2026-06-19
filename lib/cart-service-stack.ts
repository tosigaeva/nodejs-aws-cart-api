import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';

const databaseEnvironment = {
  DB_HOST: process.env.DB_HOST ?? '',
  DB_PORT: process.env.DB_PORT ?? '5432',
  DB_NAME: process.env.DB_NAME ?? '',
  DB_USER: process.env.DB_USER ?? '',
  DB_PASSWORD: process.env.DB_PASSWORD ?? '',
  DB_SSL: process.env.DB_SSL ?? 'true',
};

export class CartServiceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const cartApiHandler = new NodejsFunction(this, 'cartApiHandler', {
      functionName: 'cartApiHandler',
      entry: path.join(__dirname, '../src/lambda.ts'),
      runtime: lambda.Runtime.NODEJS_22_X,
      architecture: lambda.Architecture.ARM_64,
      handler: 'handler',
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      environment: {
        ...databaseEnvironment,
        NODE_OPTIONS: '--enable-source-maps',
      },
      bundling: {
        minify: true,
        sourceMap: true,
        preCompilation: true,
        externalModules: [
          '@nestjs/microservices',
          '@nestjs/websockets',
          'class-transformer',
          'class-validator',
        ],
      },
    });

    const api = new apigateway.LambdaRestApi(this, 'CartServiceApi', {
      handler: cartApiHandler,
      proxy: true,
      restApiName: 'Cart Service',
      description: 'Cart API backed by AWS Lambda and PostgreSQL RDS.',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          ...apigateway.Cors.DEFAULT_HEADERS,
          'Authorization',
        ],
      },
      deployOptions: {
        stageName: 'dev',
      },
    });

    new cdk.CfnOutput(this, 'CartApiUrl', {
      value: api.url,
      description: 'Cart Service API Gateway URL',
    });
  }
}
