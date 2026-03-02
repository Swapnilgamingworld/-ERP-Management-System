# ERP Management System - Setup Guide

## Step 1: Install PostgreSQL

1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer and follow the steps
3. Remember the password you set for the `postgres` user

## Step 2: Create Database

Open pgAdmin or use command line:

```bash
psql -U postgres
```

Then run:
```sql
CREATE DATABASE erp_system;
```

## Step 3: Backend Configuration

> **Update:** orders now have an `items` text column. Re-running the initializer in an existing database will add it automatically.

### Create initial admin user

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env` or pass them inline and run:

```bash
cd backend
node createAdmin.js
```

Example (inline):

```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=admin123 node createAdmin.js
```


1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=erp_system
JWT_SECRET=your_secure_jwt_secret_key_here
NODE_ENV=development
```

4. Initialize the database:
```bash
node initDb.js
```

5. Start the backend server:
```bash
npm run dev
```

You should see: `Server is running on port 5000`

## Step 4: Frontend Configuration

1. Navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend:
```bash
npm start
```

The app will open at: `http://localhost:3000`

## Step 5: Test the Application

1. Open `http://localhost:3000` in your browser
2. You should see the ERP System home page with server status
3. Check the browser console for any errors

## API Endpoints Available

### Users
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (requires token)

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is running
- Verify `.env` file has correct database credentials
- Check if port 5000 is not in use

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check CORS settings in server.js
- Check browser console for errors

### Database connection fails
- Verify PostgreSQL service is running
- Check username and password in `.env`
- Ensure `erp_system` database exists

## Next Steps

1. Create additional modules as needed
2. Add more API endpoints
3. Implement frontend pages and components
4. Add authentication UI
5. Deploy to production

