# Project Overview (Q&A for Interviews)

Below are common questions you might be asked during a technical interview about this ERP demo application, along with suggested answers. Use them to prepare concise explanations of your project.

---

### 1. **What is the purpose of this project?**
**Answer:**
This is a small-scale ERP (Enterprise Resource Planning) demonstration app. It lets users register/login, manage products, place orders, and view simple dashboards and reports. It showcases full‑stack development using Node.js, Express, PostgreSQL, and React.

### 2. **What technologies did you use and why?**
**Answer:**
- **Node.js & Express** for the backend API: they provide a lightweight, JavaScript-based server environment.
- **PostgreSQL** for the database because of its reliability and support for relational schemas.
- **React** for the frontend to build a responsive, component-driven UI.
- **Axios** for HTTP requests, **jsonwebtoken** (JWT) for authentication, **bcryptjs** for hashing passwords, **dotenv** for environment configuration, and **CORS** to allow cross-origin requests during development.

### 3. **How is authentication handled?**
**Answer:**
Users register with a username/password. Passwords are hashed with bcrypt before storage. Upon login, the server issues a JWT which the frontend stores (in localStorage) and sends with future API requests. Protected routes verify the token via middleware (`auth.js`) and set `req.userId` for controllers.

### 4. **Describe the database schema at a high level.**
**Answer:**
There are three primary tables: `users` (id, username, password, is_admin), `products` (id, name, price, quantity), and `orders` (id, user_id, items, total, created_at). IDs are `SERIAL` auto-incrementing primary keys. `user_id` in `orders` is a foreign key referencing the creator. The `items` field currently stores a free-text description.

### 5. **How do you handle user roles or permissions?**
**Answer:**
There's an `is_admin` boolean on the user record. The authorization middleware checks this flag to allow or restrict certain operations (e.g. product management is limited to admins). Frontend routes also use a `ProtectedRoute` component to guard pages.

### 6. **What are some key backend modules/files?**
**Answer:**
- `server.js`: Sets up the Express app, middleware, and route registration.
- `db.js`: Configures the PostgreSQL connection pool.
- `models/schema.js` & `initDb.js`: Creates tables and ensures the orders `items` column exists.
- Controllers (`orderController.js`, `productController.js`, `userController.js`) handle business logic for each resource. Routes under `routes/` wire HTTP paths to controllers.

### 7. **How does the frontend communicate with the backend?**
**Answer:**
The frontend uses Axios wrappers in `services/` (`apiClient.js`, `orderService.js`, etc.) to send HTTP requests to the API endpoints. Requests include the JWT token in the `Authorization` header for protected routes.

### 8. **Can you walk me through placing an order?**
**Answer:**
A logged-in user navigates to the Orders page and fills a form with an `items` description and total amount. On submit, the frontend calls `orderService.createOrder`, which POSTs to `/api/orders`. The backend’s `orderController.createOrder` inserts a new record with the current `req.userId` and returns the created order. The UI then refreshes the order list.

### 9. **What are some challenges or improvements for the future?**
**Answer:**
- The `items` field is unstructured text; a better design would store an array of product IDs and quantities.
- Performance could benefit from backend aggregation queries for dashboards rather than computing totals on the client.
- Adding paginated API responses and input validation would make the app more production-ready.

### 10. **How do you run this project locally?**
**Answer:**
1. Set up PostgreSQL and create a database; specify credentials in `backend/.env`.
2. Run `node initDb.js` in the backend folder to create tables.
3. Install backend dependencies and start with `npm run dev`.
4. In the frontend folder, install packages and run `npm start`.
5. Open `http://localhost:3000` in a browser.

---

> **Tip:** Focus on how your contributions demonstrate understanding of full‑stack concepts, clean code organization, and the ability to explain design choices clearly. Customizing answers with specifics about what you implemented or learned will make your interview responses stronger.