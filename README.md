# E-Commerce API (Express + Prisma + PostgreSQL)

Production-ready backend API for an e-commerce system using clean architecture and modular service-oriented design.

## Tech Stack

- Node.js + Express
- PostgreSQL (Prisma Postgres supported)
- Prisma ORM
- JWT auth (access + refresh tokens)
- Google OAuth 2.0 (ID token verification)
- bcrypt password hashing
- Zod validation
- dotenv configuration

## Folder Structure

```text
.
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.js
├─ src/
│  ├─ app.js
│  ├─ server.js
│  ├─ config/
│  ├─ controllers/
│  ├─ middleware/
│  ├─ routes/
│  ├─ services/
│  ├─ utils/
│  └─ validators/
├─ uploads/
├─ postman/
│  └─ ecommerce-api.postman_collection.json
├─ docs/
│  └─ curl-examples.md
├─ .env.example
└─ package.json
```

## Features

- Auth
  - Register / login with email and password
  - Google OAuth login with ID token
  - Access token + refresh token rotation
  - Role-based access control (`USER`, `ADMIN`)
- User
  - Get current profile
  - Update profile
  - Upload avatar (cloud-ready structure, local storage implementation)
- Categories
  - Admin CRUD
  - Public read/list
- Products
  - Admin create/update/delete
  - Public list with pagination, search, category filtering
  - Public product details
- Cart
  - Add, update quantity, remove, get cart, clear cart
- Orders
  - Create from cart (transactional)
  - User order history + details
  - Admin status updates (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`)
- Search
  - Global search endpoint for products and categories
- Payments
  - Pay order endpoint (marks order as paid)
  - User payment history and order payment details
- Reviews
  - Product reviews listing
  - Authenticated create/update/delete own review
- Coupons
  - Public coupon validation by code and amount
  - Admin coupon CRUD and activation controls
- Wishlist
  - User wishlist add/list/remove/clear
- Admin
  - Dashboard overview stats
  - Paginated users/orders/payments endpoints
- Security
  - CORS
  - Helmet
  - Rate limiting
  - Global error handling
  - Input validation middleware

## Environment Setup

1. Copy env file:

```bash
cp .env.example .env
```

1. Update required values in `.env`:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `GOOGLE_CLIENT_ID` (for Google login)

For Prisma Postgres (Prisma Console), use:

- `DATABASE_URL`: pooled URL (`pooled.db.prisma.io`)
- `DIRECT_URL`: direct URL (`db.prisma.io`)

## Install and Run

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Server base URL:

```text
http://localhost:4000
```

Health check:

```text
GET /health
```

## Prisma Migration Setup

### Use Prisma Postgres (Hosted on Prisma)

1. Create a database in Prisma Console: [https://console.prisma.io](https://console.prisma.io)
2. Open the database and click **Connect to your database**
3. Generate and copy both connection strings:

- pooled URL
- direct URL

1. Put them in `.env` as:

```env
DATABASE_URL="postgres://USER:PASSWORD@pooled.db.prisma.io:5432/postgres?sslmode=require"
DIRECT_URL="postgres://USER:PASSWORD@db.prisma.io:5432/postgres?sslmode=require"
```

- Generate Prisma client:

```bash
npm run prisma:generate
```

- Create/apply development migration:

```bash
npm run prisma:migrate
```

- Apply migrations in production:

```bash
npm run prisma:deploy
```

## Seed Data

Seed script creates:

- default admin user from env (`DEFAULT_ADMIN_EMAIL`, `DEFAULT_ADMIN_PASSWORD`)
- sample categories
- sample products

Run:

```bash
npm run prisma:seed
```

## API Base Routes

- `/api/v1/auth`
- `/api/v1/users`
- `/api/v1/products`
- `/api/v1/categories`
- `/api/v1/search`
- `/api/v1/cart`
- `/api/v1/orders`
- `/api/v1/payments`
- `/api/v1/reviews`
- `/api/v1/coupons`
- `/api/v1/wishlist`
- `/api/v1/admin`

See:

- `docs/curl-examples.md`
- `postman/ecommerce-api.postman_collection.json`

## Production Notes

- Use strong secrets and rotate regularly.
- Set strict CORS origin(s) in production.
- Serve uploads via object storage (S3/GCS/Azure Blob) for horizontal scaling.
- Add Redis-backed rate limiting/session controls for multi-instance deployment.
- Add automated tests and CI/CD for deployment safety.
