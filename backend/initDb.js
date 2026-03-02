const pool = require('./db');
const { createUsersTable, createProductsTable, createOrdersTable } = require('./models/schema');

const initializeDatabase = async () => {
  try {
    console.log('Initializing database...');

    // Create tables
    await pool.query(createUsersTable);
    console.log('✓ Users table created');

    await pool.query(createProductsTable);
    console.log('✓ Products table created');

    await pool.query(createOrdersTable);
    console.log('✓ Orders table created');

    // ensure the new "items" column exists for existing installations
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS items TEXT;`);
    console.log('✓ Orders table items column ensured');

    console.log('Database initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error.message);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
