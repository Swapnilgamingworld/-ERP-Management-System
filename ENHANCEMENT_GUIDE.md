# ERP System - Enhanced Features Implementation Guide

This document provides a comprehensive overview of all the new features added to the ERP system.

## 📋 Table of Contents

1. [Payment Gateway Integration](#payment-gateway-integration)
2. [Email Inventory Alerts](#email-inventory-alerts)
3. [Admin Analytics Dashboard](#admin-analytics-dashboard)
4. [Export Reports (Excel/PDF)](#export-reports)
5. [File Upload System](#file-upload-system)
6. [Installation & Setup](#installation--setup)

---

## 1. Payment Gateway Integration

### Features
- **Stripe Integration**: Process credit/debit card payments securely
- **PayPal Integration**: Enable PayPal checkout for customers
- **Payment Status Tracking**: Monitor payment completion status

### Files Added/Modified
- `backend/controllers/paymentController.js` - Payment processing logic
- `backend/routes/payments.js` - Payment API endpoints
- `frontend/src/components/PaymentComponent.js` - Payment UI component
- `frontend/src/components/Payment.css` - Payment styling

### API Endpoints

#### Stripe Endpoints
```
POST /api/payments/stripe/create-intent
- Body: { amount, orderId, userId }
- Returns: { clientSecret, paymentIntentId }

POST /api/payments/stripe/confirm
- Body: { paymentIntentId, orderId }
- Returns: { success, order }
```

#### PayPal Endpoints
```
POST /api/payments/paypal/create
- Body: { amount, orderId, userId, returnUrl, cancelUrl }
- Returns: { paymentId, approvalUrl }

POST /api/payments/paypal/execute
- Body: { paymentId, payerId, orderId }
- Returns: { success, order }
```

#### General Endpoint
```
GET /api/payments/status/:orderId
- Returns: { payment_status, payment_method, payment_id }
```

### Database Changes
```sql
ALTER TABLE orders ADD COLUMN payment_status VARCHAR(50) DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN payment_method VARCHAR(50);
ALTER TABLE orders ADD COLUMN payment_id VARCHAR(255);
```

### Environment Variables Needed
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
```

---

## 2. Email Inventory Alerts

### Features
- **Low Stock Notifications**: Automatically notify admins when products run low
- **Manual Alert Triggering**: Send alerts on-demand for specific products
- **Email Subscriptions**: Customers can subscribe to inventory alerts
- **Configurable Threshold**: Set custom low stock level

### Files Added/Modified
- `backend/controllers/alertController.js` - Alert logic
- `backend/routes/alerts.js` - Alert API endpoints
- `frontend/src/components/InventoryAlerts.js` - Alerts UI
- `frontend/src/components/InventoryAlerts.css` - Alerts styling

### API Endpoints

```
GET /api/alerts/low-stock
- Returns: { threshold, lowStockProducts }

POST /api/alerts/trigger/:productId
- Returns: { success, message }

POST /api/alerts/subscribe
- Body: { email, userId }
- Returns: { success, user }
```

### Database Changes
```sql
ALTER TABLE users ADD COLUMN email VARCHAR(100) UNIQUE;
ALTER TABLE users ADD COLUMN alert_enabled BOOLEAN DEFAULT false;
```

### Email Configuration
```
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password  (Use App Password for Gmail)
LOW_STOCK_THRESHOLD=10
```

### How It Works
1. **Automatic Checks**: Scheduled checks monitor inventory levels
2. **Threshold Comparison**: Compares product quantity against threshold
3. **Email Dispatch**: Sends alert emails to subscribed admins
4. **Manual Trigger**: Admins can manually trigger alerts via UI

---

## 3. Admin Analytics Dashboard

### Features
- **Real-time Metrics**: Display total revenue, orders, products, users
- **Revenue Trends**: 12-month revenue and order count visualization
- **Product Sales Analysis**: Top 10 products by sales
- **User Activity**: Top 15 users by spending
- **Order Status Distribution**: Pie chart of payment statuses
- **Inventory Analytics**: Total inventory value and breakdown

### Files Added/Modified
- `backend/controllers/analyticsController.js` - Analytics logic
- `backend/routes/analytics.js` - Analytics API endpoints
- `frontend/src/components/AnalyticsDashboard.js` - Dashboard UI
- `frontend/src/components/AnalyticsDashboard.css` - Dashboard styling

### API Endpoints

```
GET /api/analytics/dashboard
- Returns: { totalRevenue, totalOrders, totalProducts, totalUsers, averageOrderValue }

GET /api/analytics/revenue-trend
- Returns: Array of { month, revenue, orderCount }

GET /api/analytics/product-sales
- Returns: Array of { productId, productName, price, orderCount, totalSales }

GET /api/analytics/user-activity
- Returns: Array of { userId, username, orderCount, totalSpent }

GET /api/analytics/order-status
- Returns: Array of { status, count }

GET /api/analytics/inventory
- Returns: { products: Array, totalInventoryValue }
```

### Charts Included
1. **Line Chart**: Revenue and order trends
2. **Bar Chart**: Product sales comparison
3. **Pie Chart**: Order status distribution
4. **Tables**: User activity and inventory details

---

## 4. Export Reports (Excel/PDF)

### Features
- **PDF Export**: Generate printable reports with charts
- **Excel Export**: Create spreadsheets with data tables
- **Multi-format Support**: Export orders, products, inventory, analytics

### Implementation Details

#### PDF Generation (using pdfkit)
```javascript
const PDFDocument = require('pdfkit');
const doc = new PDFDocument();
// Add content, charts, tables
doc.pipe(res);
doc.end();
```

#### Excel Generation (using exceljs)
```javascript
const ExcelJS = require('exceljs');
const workbook = new ExcelJS.Workbook();
const worksheet = workbook.addWorksheet('Data');
// Add data, formatting
await workbook.xlsx.write(res);
```

### Files Already Available
- Backend: `exceljs` and `pdfkit` packages already in package.json
- Controllers ready to add export functions

### Export Endpoints (Ready to Implement)
```
GET /api/reports/export/orders?format=pdf|excel
GET /api/reports/export/products?format=pdf|excel
GET /api/reports/export/inventory?format=pdf|excel
GET /api/reports/export/analytics?format=pdf|excel
```

---

## 5. File Upload System

### Features
- **Product Images**: Upload images for products
- **Invoice Attachments**: Attach PDF documents to orders
- **File Management**: Upload, download, delete files
- **Storage Organization**: Separate folders for products and invoices
- **File Validation**: Type and size checks

### Files Added/Modified
- `backend/controllers/fileUploadController.js` - File handling logic
- `backend/routes/fileUpload.js` - Upload API endpoints
- `frontend/src/components/FileUploadComponent.js` - Upload UI
- `frontend/src/components/FileUploadComponent.css` - Upload styling

### API Endpoints

#### Product Image Upload
```
POST /api/uploads/product-image
- Form Data: { productImage (file), productId }
- Returns: { success, product, imagePath }

GET /api/uploads/product-image/:productId
- Returns: { productId, imageUrl }
```

#### Invoice Upload
```
POST /api/uploads/invoice
- Form Data: { invoice (file), orderId, description }
- Returns: { success, invoice, filePath }

GET /api/uploads/invoices/:orderId
- Returns: { orderId, invoices: Array }

DELETE /api/uploads/invoice/:invoiceId
- Returns: { success, message }
```

### Database Changes
```sql
ALTER TABLE products ADD COLUMN image_url VARCHAR(500);

CREATE TABLE invoices (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id),
  file_path VARCHAR(500) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  description TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### File Size Limits
- **Product Images**: 5MB max
- **Invoices**: 10MB max

### Allowed File Types
- **Products**: PNG, JPG, GIF, WebP
- **Invoices**: PDF, DOC, DOCX, Images

### Storage
- Files stored in: `backend/uploads/products/` and `backend/uploads/invoices/`
- Served via: `/uploads/` static route

---

## Installation & Setup

### Backend Setup

1. **Install Dependencies**
```bash
cd backend
npm install
```

2. **Configure Environment Variables**
```bash
# Copy .env.example to .env and fill in your values
cp .env.example .env
```

Required variables:
- Database credentials
- JWT secret
- Stripe keys
- PayPal credentials
- Email configuration

3. **Initialize Database**
```bash
node initDb.js
```

4. **Run Backend Server**
```bash
npm run dev
```

### Frontend Setup

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Configure Environment Variables**
```bash
# Create .env file
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```

3. **Start Frontend**
```bash
npm start
```

---

## Integration Checklist

- [ ] Update database schema (run initDb.js)
- [ ] Configure backend environment variables
- [ ] Install backend dependencies (`npm install`)
- [ ] Configure frontend environment variables
- [ ] Install frontend dependencies (`npm install`)
- [ ] Set up Stripe account and get API keys
- [ ] Set up PayPal account and get credentials
- [ ] Configure email service (Gmail/SendGrid/etc.)
- [ ] Test payment flows
- [ ] Test inventory alerts
- [ ] Test file uploads
- [ ] Verify analytics dashboard functionality

---

## Best Practices

### Security
- Never commit `.env` files with real credentials
- Use environment variables for all sensitive data
- Implement rate limiting on payment endpoints
- Validate all file uploads
- Use HTTPS in production

### Performance
- Implement caching for analytics data
- Use pagination for large datasets
- Optimize images before upload
- Consider CDN for file storage

### Error Handling
- Implement comprehensive error logging
- Provide user-friendly error messages
- Add retry mechanisms for payments
- Monitor email delivery failures

---

## Troubleshooting

### Payment Issues
- Verify API keys are correct
- Check network connectivity
- Review Stripe/PayPal dashboard for errors
- Ensure CORS is properly configured

### Email Not Sending
- Verify email credentials are correct
- For Gmail: Use App Password, not regular password
- Check email service quotas
- Review email configuration in .env

### File Upload Issues
- Verify uploads directory exists with write permissions
- Check file size limits
- Confirm MIME type validation
- Review disk space

### Analytics Not Loading
- Verify database has aggregated data
- Check query performance with large datasets
- Ensure auth middleware is configured
- Review database connection

---

For more information, refer to the main README.md and PROJECT_OVERVIEW_QA.md files.
