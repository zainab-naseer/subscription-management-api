# subscription-api

Minimal, production-minded subscription management backend built with NestJS, MongoDB (Mongoose), and Stripe. It exposes JWT-protected endpoints for signup/login, Stripe Checkout session creation, webhook handling, subscription lifecycle, and admin reporting. Swagger docs, Postman collection, and Jest test suites are included.

# Features

- Email/password signup & login with bcrypt hashing and JWT issuance
- Role-aware guards (User/Admin) protecting subscription/admin endpoints
- Hard-coded plan catalog (Basic, Standard, Premium)
- Stripe Checkout (subscription mode) session creation via `POST /checkout`
- Stripe webhook listener for `checkout.session.completed` & `invoice.payment_succeeded`
- MongoDB persistence for users and subscription/payment state
- Subscription retrieval & cancellation (`GET /subscription`, `POST /subscription/cancel`)
- Admin overview (`GET /admin/subscriptions`)
- NestJS Logger-backed Stripe service & global exception filter
- Swagger UI at `/docs`
- Jest unit/integration test suites + Supertest flow test
- Postman collection for quick manual verification

# Prerequisites

- Node.js 18+
- npm 9+
- MongoDB instance (local or Atlas)
- Stripe test keys

# Installation

```cd subscription-api```
```npm install```

 `src/plans/plans.constants.ts` has hard coded plans & heir stripe plan ids.

# Running the API

```npm run start:dev```

Swagger docs: `http://localhost:3000/docs`

# Testing
```npm test ```

# Stripe Webhooks

Expose your local server using Stripe CLI:

```stripe listen --forward-to localhost:3000/webhook```

Set the output webhook secret as `STRIPE_WEBHOOK_SECRET`.

# Postman Collection

Import `postman/subscription-api.postman_collection.json` and set the `baseUrl` variable (default `http://localhost:3000`). Acquire a JWT via `/auth/signup` or `/auth/login`, then set `{{accessToken}}` / `{{adminToken}}` collection variables to exercise protected routes.
