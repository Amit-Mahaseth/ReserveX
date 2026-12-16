# ReserveX Backend

The ReserveX backend is implemented as separate Express services. Each service has its own dependencies and environment configuration.

## Services

### Auth

Handles user registration, login, logout, and authenticated user details.

- Directory: `Auth/`
- Entry point: `server.js`
- Default port: `3000`
- API prefix: `/api/auth`
- MongoDB and Redis connections
- JWT authentication and Redis-backed rate limiting

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Start it:

```bash
cd Auth
npm install
npm run dev
```

### Account

Handles account creation.

- Directory: `Account/`
- Entry point: `server.js`
- Default port: `3001`
- API prefix: `/api/account`
- MongoDB connection

```text
POST /api/account/create-account
```

Start it:

```bash
cd Account
npm install
npm run dev
```

### Transaction

Provides the transaction creation endpoint.

- Directory: `Transaction/`
- Entry point: `server.js`
- Default port: `3000`
- API prefix: `/api/transaction`
- MongoDB connection

```text
POST /api/transaction/
```

Start it:

```bash
cd Transaction
npm install
npm start
```

Set a different `PORT` value when running this service alongside the Auth service.

### Ledger

Contains ledger models, database access, middleware, and controllers.

- Directory: `Ledger/`
- Package script: `npm start`
- MongoDB and Redis modules are present
- HTTP server and route configuration are not implemented yet

```bash
cd Ledger
npm install
npm start
```

## Environment Variables

Configure each service through a local `.env` file. Do not commit `.env` files.

Common variables include:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/reservex
JWT_SECRET=replace-with-a-secure-secret
NODE_ENV=development
REDIS_URL=redis://localhost:6379
```

Use service-specific values as needed:

- Auth: `PORT`, `MONGO_URI`, `JWT_SECRET`, `NODE_ENV`, and `REDIS_URL`
- Account: `PORT`, `MONGO_URI`, `JWT_SECRET`, and `NODE_ENV`
- Transaction: `PORT`, `MONGO_URI`, `JWT_SECRET`, and `NODE_ENV`
- Ledger: configure MongoDB and Redis connection values as required by its modules

## Shared Runtime Requirements

- MongoDB must be reachable from the services that use `MONGO_URI`
- Redis must be reachable when Redis-backed features are enabled
- JWT-protected routes require a valid `JWT_SECRET` and authenticated cookie or token, according to each middleware implementation
