## Project Overview

**Simple description:**

- This is a small ERP (Enterprise Resource Planning) demo application built with a Node.js + Express backend, PostgreSQL database, and a React frontend. It provides basic user authentication, product management, orders, inventory views, and simple reports.

**What the app does (in plain words):**

- Users can register and log in.
- Admins can add and manage products.
- Logged-in users can create orders (the server records which user created each order).
- The dashboard shows totals for products, orders, and total revenue.
- Orders include a short `items` description to indicate what should be purchased.

## Technologies Used

- **Node.js** — JavaScript runtime used for the backend server.
- **Express** — Lightweight web framework for building API routes and middleware.
- **PostgreSQL** — Relational database to store users, products, and orders.
- **pg** — Node.js Postgres client used to connect and run queries.
- **React** — Frontend library for building the user interface and pages.
- **axios** — HTTP client used by the frontend to call the backend API.
- **JWT (jsonwebtoken)** — JSON Web Tokens for user authentication and protected API routes.
- **bcryptjs** — Password hashing library for secure user passwords.
- **dotenv** — Loads environment variables from `.env` for configuration.
- **CORS** — Enables cross-origin requests between frontend and backend during development.

## Key Files / Where Things Live

- Backend server: `backend/server.js` — Express app and route registration.
- DB connection: `backend/db.js` — `pg` Pool configuration.
- DB schema/init: `backend/models/schema.js` & `backend/initDb.js` — creates tables and ensures the `items` column exists on `orders`.
- Orders API: `backend/controllers/orderController.js` and `backend/routes/orders.js`.
- Frontend pages: `frontend/src/pages/` — `Dashboard.js`, `Orders.js`, `Products.js`, `Users.js`, etc.
- Frontend services: `frontend/src/services/` — API wrappers like `orderService.js` and `apiClient.js`.

## How IDs and User IDs Work (simple)

- `id` columns (for users, products, orders) are auto-incrementing primary keys created by PostgreSQL using `SERIAL`. New records automatically get the next number (1, 2, 3, ...).
- `user_id` on an order is set by the server from the currently authenticated user (taken from the JWT). The frontend shows the current user id for clarity but does not need to send a manual `user_id` when creating an order.

## Run the project locally (quick steps)

1. Create the database and set credentials in `backend/.env`.
2. Initialize tables (adds `items` column if missing):

```bash
cd backend
node initDb.js
```

3. Start the backend:

```bash
cd backend
npm install
npm run dev
```

4. Start the frontend:

```bash
cd frontend
npm install
npm start
```

5. Open the app at `http://localhost:3000` and log in / register.

## Notes & Next Ideas

- The `items` field on orders is a free-text description; if you want to pick actual products into each order, we can change the UI to allow selecting products and store a structured JSON array instead.
- Consider computing aggregated stats on the backend for performance if your dataset grows.

---

If you'd like this overview moved into `backend/README.md` or expanded into separate docs (API reference, deployment steps), tell me where and I'll add it.
