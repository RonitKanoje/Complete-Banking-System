# Banking System API

A Node.js and Express API for user registration, account creation, balance lookup, and account-to-account transfers. MongoDB stores users, accounts, transactions, and ledger entries. Transfers use a MongoDB session transaction and an idempotency key.

## Requirements

- Node.js and npm
- MongoDB configured as a replica set (MongoDB multi-document transactions require a replica set or sharded cluster)
- Gmail OAuth2 credentials for the email notifications

## Setup

Run the following commands from the `Backend` directory:

```bash
npm install
```

Create a `.env` file in `Backend`:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/banking-system?replicaSet=rs0
JWT_SECRET=replace-with-a-long-random-secret
EMAIL_USER=your-address@gmail.com
CLIENT_ID=your-google-oauth-client-id
CLIENT_SECRET=your-google-oauth-client-secret
REFRESH_TOKEN=your-google-oauth-refresh-token
```

Use values from your own MongoDB and Google OAuth setup. Do not commit `.env` or publish secrets.

Start the API:

```bash
npm run dev
```

For a normal start without file watching:

```bash
npm start
```

The server listens on port `3000`. The root route, `GET /`, returns a welcome message. The development script uses `npx nodemon`.

## Authentication

Register or log in to receive a JWT. The API also sets the token in a `token` cookie. For requests without that cookie, send the token as a bearer token:

```http
Authorization: Bearer <token>
```

Account routes and regular transfers require authentication. Logout adds the current token to a blacklist and clears the cookie.

## API routes

All request and response bodies use JSON.

| Method | Path | Authentication | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` | No | API welcome response |
| `POST` | `/api/auth/register` | No | Register a user with `name`, `email`, and `password` |
| `POST` | `/api/auth/login` | No | Log in with `email` and `password` |
| `POST` | `/api/auth/logout` | No | Blacklist the cookie or bearer token and clear the cookie |
| `POST` | `/api/accounts` | User | Create an account for the authenticated user |
| `GET` | `/api/accounts` | User | List accounts belonging to the authenticated user |
| `GET` | `/api/accounts/balance/:accountId` | User | Look up an account balance |
| `POST` | `/api/transactions` | User | Transfer funds between accounts |
| `POST` | `/api/transactions/system/initial-funds` | System user | Create an initial-funds transaction |

### Example requests

Register:

```json
{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "password": "a-long-password"
}
```

Create an account (authenticated):

```http
POST /api/accounts
Authorization: Bearer <token>
```

Transfer (authenticated):

```json
{
  "fromAccount": "<source-account-id>",
  "toAccount": "<destination-account-id>",
  "amount": 250,
  "idempotencyKey": "<unique-key-for-this-transfer>"
}
```

Use a fresh idempotency key for each intended transfer. Reusing a key returns the prior transaction result when one exists. Account balances are calculated from ledger credits minus debits. Account currency defaults to INR.

## Data and transaction notes

- Passwords are hashed with bcrypt before storage.
- JWTs expire after three days.
- Ledger entries are intended to be immutable.
- Transfer writes are grouped in a MongoDB transaction. A standalone MongoDB server does not support this flow; use a replica set or sharded deployment.
- Registration and successful transfers attempt to send email through the configured Gmail OAuth2 transport.
- The system initial-funds route accepts only a JWT containing the `is_system_user` claim. This repository does not include a system-user token provisioning command.

## Current implementation notes

- `GET /api/accounts/balance/:accountId` currently calculates the balance but does not send a response, so clients may wait indefinitely.
- The token blacklist model has a schema variable name mismatch that can prevent the application from starting. Fix the model before relying on logout or blacklist behavior.
- Regular transaction validation checks that both account IDs exist, but does not verify that the authenticated user owns the source account.

The package does not currently define an automated test suite; its `npm test` script exits with a `no test specified` message.
