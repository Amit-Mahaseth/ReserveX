# ReserveX

ReserveX is a microservice-based reservation platform. The repository currently contains the backend services for authentication, account management, transactions, and ledger operations.

## Repository Structure

```text
ReserveX/
├── Backend/
│   ├── Account/        # Account creation and account management
│   ├── Auth/           # Registration, login, logout, and authentication
│   ├── Ledger/         # Ledger models, database access, and middleware
│   ├── Notification/   # Email delivery
│   └── Transaction/    # Reservation or transaction operations
└── .gitignore
```

## Technology Stack

- Node.js
- Express
- MongoDB with Mongoose
- Redis
- JSON Web Tokens
- bcryptjs
- express-validator

## Backend Services

| Service | Default Port | API Base Path |
|---|---:|---|
| Auth | 3000 | `/api/auth` |
| Account | 3001 | `/api/account` |
| Transaction | 3000 | `/api/transaction` |
| Ledger | Not configured | No HTTP server configured yet |
| Notification | Configurable | No API routes configured yet |

The Auth and Transaction services use port `3000` by default, so run them on separate ports with the `PORT` environment variable if both are started together.

See [Backend/README.md](Backend/README.md) for setup instructions and API details.

Backend services have per-service Jest tests that do not require a MongoDB instance or `mongodb-memory-server`. The Notification tests also mock Nodemailer and require no live email credentials.

## Prerequisites

- Node.js and npm
- MongoDB
- Redis, required by the Auth and Account services

## Quick Start

Each service is run independently.

```bash
cd Backend/Auth
npm install
npm run dev
```

In separate terminals:

```bash
cd Backend/Account
npm install
npm run dev
```

```bash
cd Backend/Transaction
npm install
npm start
```
