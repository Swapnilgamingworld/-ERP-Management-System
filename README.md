# ERP Management System

A comprehensive Enterprise Resource Planning (ERP) system built with Node.js, Express, PostgreSQL, and React.

## Project Structure

```
ERP/
├── backend/          # Node.js + Express backend
│   ├── routes/       # API routes
│   ├── controllers/  # Business logic
│   ├── models/       # Database schemas
│   ├── middleware/   # Authentication & validation
│   ├── utils/        # Utility functions
│   ├── server.js     # Express server
│   ├── db.js         # Database connection
│   └── package.json
│
└── frontend/         # React frontend
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── App.js
    │   └── index.js
    ├── public/
    └── package.json
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- PostgreSQL (v12 or higher)

## Installation

### 1. Clone or Download Project
```bash
cd d:\ERP
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file from `.env.example`:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=erp_system
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

Create PostgreSQL database:
```sql
CREATE DATABASE erp_system;
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

## Running the Application

> **Note:** Orders now support an `items` field describing what to buy. After pulling updates you can apply the schema change by re‑running the initializer; it will create the column if it doesn't exist:
>
> ```bash
> cd backend
> node initDb.js
> ```
>
> Existing data will remain intact.

### Create an initial admin user

You can create a default admin account so you can manage users and reports. Either set the variables in `backend/.env`:

**New feature:**
- **Report export** – visit the reports page and use the buttons to download the business report as CSV, Excel (`.xlsx`) or PDF. The backend exposes a helper endpoint at `/api/reports/export?format=xlsx|pdf` that streams the file using `exceljs` or `pdfkit`.

```
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

then run:

```bash
cd backend
node createAdmin.js
```

Or run the command with env vars inline:

```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=admin123 node createAdmin.js
```


### Start Backend
```bash
cd backend
npm run dev
```

Backend runs on: `http://localhost:5000`

### Start Frontend
```bash
cd frontend
npm start
```

Frontend runs on: `http://localhost:3000`

## Features

- User Authentication (Registration & Login)
- Role-based Access Control
- Products Management
- Orders Management
- Responsive UI
- 🆕 **Payment Gateway Integration** (Stripe & PayPal)
- 🆕 **Email Inventory Alerts** (Low stock notifications)
- 🆕 **Admin Analytics Dashboard** (Real-time charts & metrics)
- 🆕 **File Upload System** (Product images & invoice attachments)
- 🆕 **Report Export** (Excel & PDF formats)

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (protected)

## Next Steps

1. Configure PostgreSQL database connection
2. Run database setup scripts
3. Create additional modules as needed
4. Deploy to production

## 🆕 Enhanced Features

This ERP system now includes advanced features for payment processing, inventory management, and business analytics:

### 1. **Payment Gateway Integration**
- Stripe payment processing for credit/debit cards
- PayPal integration for alternative payments
- Payment status tracking and order reconciliation
- See `ENHANCEMENT_GUIDE.md` for detailed setup

### 2. **Email Inventory Alerts**
- Automatic low stock notifications for admins
- Configurable inventory thresholds
- Manual alert triggering for specific products
- Email subscription management

### 3. **Admin Analytics Dashboard**
- Real-time KPIs (revenue, orders, products, users)
- Interactive charts (line, bar, pie charts)
- Revenue trends over 12 months
- Top products and user spending analysis
- Inventory value tracking

### 4. **File Upload System**
- Upload product images (PNG, JPG, GIF, WebP)
- Attach invoices to orders (PDF, DOC, DOCX)
- Secure file storage with access controls
- File deletion and management

### 5. **Report Export**
- Export analytics and reports to Excel (.xlsx)
- Generate PDF reports with charts
- Multiple export formats available

## Configuration

### Environment Variables Required

**Backend (.env)**
```
# Payment Processing
STRIPE_SECRET_KEY=sk_test_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...

# Email Alerts
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
LOW_STOCK_THRESHOLD=10

# Other
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env)**
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```

See `backend/.env.example` and `frontend/.env.example` for complete templates.

## Documentation

- **[ENHANCEMENT_GUIDE.md](./ENHANCEMENT_GUIDE.md)** - Detailed implementation guide for all new features
- **[PROJECT_OVERVIEW_QA.md](./PROJECT_OVERVIEW_QA.md)** - Interview-ready Q&A about the project
- **[PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)** - Original project overview

