const pool = require('../db');

// Get dashboard analytics
const getDashboardAnalytics = async (req, res) => {
  try {
    // Total revenue
    const revenueResult = await pool.query(
      'SELECT COALESCE(SUM(total), 0) as total_revenue FROM orders WHERE payment_status = \'completed\''
    );

    // Order count
    const orderResult = await pool.query(
      'SELECT COUNT(*) as total_orders FROM orders'
    );

    // Product count
    const productResult = await pool.query(
      'SELECT COUNT(*) as total_products FROM products'
    );

    // User count
    const userResult = await pool.query(
      'SELECT COUNT(*) as total_users FROM users'
    );

    // Average order value
    const avgOrderResult = await pool.query(
      'SELECT COALESCE(AVG(total), 0) as avg_order_value FROM orders WHERE payment_status = \'completed\''
    );

    res.json({
      totalRevenue: parseFloat(revenueResult.rows[0].total_revenue),
      totalOrders: parseInt(orderResult.rows[0].total_orders),
      totalProducts: parseInt(productResult.rows[0].total_products),
      totalUsers: parseInt(userResult.rows[0].total_users),
      averageOrderValue: parseFloat(avgOrderResult.rows[0].avg_order_value)
    });
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get revenue trend (monthly)
const getRevenueTrend = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COALESCE(SUM(total), 0) as revenue,
        COUNT(*) as order_count
      FROM orders
      WHERE payment_status = 'completed'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
      LIMIT 12
    `);

    const data = result.rows.map(row => ({
      month: new Date(row.month).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
      revenue: parseFloat(row.revenue),
      orderCount: parseInt(row.order_count)
    }));

    res.json(data.reverse());
  } catch (error) {
    console.error('Error fetching revenue trend:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get product sales data
const getProductSalesData = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.price,
        COUNT(o.id) as order_count,
        COALESCE(SUM(o.total), 0) as total_sales
      FROM products p
      LEFT JOIN orders o ON o.items LIKE '%' || p.name || '%'
      GROUP BY p.id, p.name, p.price
      ORDER BY total_sales DESC
      LIMIT 10
    `);

    const data = result.rows.map(row => ({
      productId: row.id,
      productName: row.name,
      price: parseFloat(row.price),
      orderCount: parseInt(row.order_count),
      totalSales: parseFloat(row.total_sales)
    }));

    res.json(data);
  } catch (error) {
    console.error('Error fetching product sales data:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get user activity data
const getUserActivityData = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id,
        u.username,
        COUNT(o.id) as order_count,
        COALESCE(SUM(o.total), 0) as total_spent
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      GROUP BY u.id, u.username
      ORDER BY total_spent DESC
      LIMIT 15
    `);

    const data = result.rows.map(row => ({
      userId: row.id,
      username: row.username,
      orderCount: parseInt(row.order_count),
      totalSpent: parseFloat(row.total_spent)
    }));

    res.json(data);
  } catch (error) {
    console.error('Error fetching user activity data:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get order status distribution
const getOrderStatusDistribution = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        payment_status,
        COUNT(*) as count
      FROM orders
      GROUP BY payment_status
    `);

    const data = result.rows.map(row => ({
      status: row.payment_status || 'pending',
      count: parseInt(row.count)
    }));

    res.json(data);
  } catch (error) {
    console.error('Error fetching order status distribution:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get inventory analytics
const getInventoryAnalytics = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        name,
        quantity,
        price,
        (quantity * price) as total_value
      FROM products
      ORDER BY total_value DESC
    `);

    const data = result.rows.map(row => ({
      productName: row.name,
      quantity: parseInt(row.quantity),
      price: parseFloat(row.price),
      totalValue: parseFloat(row.total_value)
    }));

    const totalInventoryValue = data.reduce((sum, item) => sum + item.totalValue, 0);

    res.json({
      products: data,
      totalInventoryValue
    });
  } catch (error) {
    console.error('Error fetching inventory analytics:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getDashboardAnalytics,
  getRevenueTrend,
  getProductSalesData,
  getUserActivityData,
  getOrderStatusDistribution,
  getInventoryAnalytics
};
