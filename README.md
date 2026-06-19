# nodejs-aws-cart-api

## Task 8: RDS Cart Service

This cart API is wrapped for AWS Lambda with AWS CDK and stores cart data in PostgreSQL RDS.

### AWS resources

- `CartServiceStack`
- Lambda function `cartApiHandler`
- API Gateway proxy API for the Nest.js application

### PostgreSQL setup

Create a PostgreSQL RDS instance, then execute:

```sql
\i sql/schema.sql
\i sql/seed.sql
```

The required tables are:

- `carts`
- `cart_items`

`cart_items` also stores product title, description, and price so the existing frontend cart response keeps the original product shape.

### Environment

Create `.env` from `env.example`:

```env
DB_HOST=your-rds-endpoint.eu-central-1.rds.amazonaws.com
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your-password
DB_SSL=true
```

### CDK commands

```bash
npm run build
npm run synth
npm run deploy
```

After deployment, use the `CartApiUrl` stack output as the frontend cart API URL.

## Installation

```bash
npm install
```



## Running the app

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run start:prod
```


## Test

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

### Create user and get auth token

register user with `POST` http://localhost:4000/api/auth/register

Body:
```json
{
  "name": "your_github_login",
  "password": "TEST_PASSWORD"
}
```

**get token** with `POST` http://localhost:4000/api/auth/login

Body
```json
{
  "username": "your_github_login",
  "password": "TEST_PASSWORD"
}
```
Response
```json
{
  "token_type": "Basic",
  "access_token": "eW91ckdpdGh1YkxvZ2luOlRFU1RfUEFTU1dPUkQ="
}

```

**Or you can do it with bash script, make sure you have installed `curl` in your system**

Put content of env.example to .env and **update credentials**:
```bash
cat env.example > .env
```

Create user and get token
```bash
./get-token.sh
```
if command failed make script executable
```bash
chmod +x ./get-token.sh
```
