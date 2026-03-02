const nodemailer = require('nodemailer');
const pool = require('../db');

// Configure email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send low stock alert email
const sendLowStockAlert = async (productId, productName, quantity, threshold) => {
  try {
    const admins = await pool.query(
      'SELECT email FROM users WHERE is_admin = true'
    );

    if (admins.rows.length === 0) return;

    const adminEmails = admins.rows.map(admin => admin.email).join(', ');

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: adminEmails,
      subject: `⚠️ Low Stock Alert: ${productName}`,
      html: `
        <h2>Inventory Alert</h2>
        <p><strong>Product:</strong> ${productName}</p>
        <p><strong>Product ID:</strong> ${productId}</p>
        <p><strong>Current Quantity:</strong> ${quantity}</p>
        <p><strong>Alert Threshold:</strong> ${threshold}</p>
        <p style="color: #d32f2f;">Please reorder this product soon to avoid stockouts.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Low stock alert sent for product: ${productName}`);
  } catch (error) {
    console.error('Error sending low stock alert:', error);
  }
};

// Check inventory and send alerts
const checkInventoryAndAlert = async () => {
  try {
    const threshold = parseInt(process.env.LOW_STOCK_THRESHOLD || 10);

    const result = await pool.query(
      'SELECT id, name, quantity FROM products WHERE quantity <= $1',
      [threshold]
    );

    for (const product of result.rows) {
      await sendLowStockAlert(product.id, product.name, product.quantity, threshold);
    }
  } catch (error) {
    console.error('Error checking inventory:', error);
  }
};

// Manually trigger inventory alert
const triggerInventoryAlert = async (req, res) => {
  try {
    const { productId } = req.params;

    const productResult = await pool.query(
      'SELECT id, name, quantity FROM products WHERE id = $1',
      [productId]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = productResult.rows[0];
    const threshold = parseInt(process.env.LOW_STOCK_THRESHOLD || 10);

    if (product.quantity > threshold) {
      return res.status(400).json({
        error: `Product quantity (${product.quantity}) is above threshold (${threshold})`
      });
    }

    await sendLowStockAlert(product.id, product.name, product.quantity, threshold);
    res.json({ success: true, message: `Alert sent for ${product.name}` });
  } catch (error) {
    console.error('Error triggering alert:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get low stock products
const getLowStockProducts = async (req, res) => {
  try {
    const threshold = parseInt(process.env.LOW_STOCK_THRESHOLD || 10);

    const result = await pool.query(
      `SELECT id, name, quantity, price 
       FROM products 
       WHERE quantity <= $1 
       ORDER BY quantity ASC`,
      [threshold]
    );

    res.json({
      threshold,
      lowStockProducts: result.rows
    });
  } catch (error) {
    console.error('Error fetching low stock products:', error);
    res.status(500).json({ error: error.message });
  }
};

// Subscribe admin to email alerts
const subscribeToAlerts = async (req, res) => {
  try {
    const { userId, email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Store email preference in database
    const query = `
      UPDATE users 
      SET email = $1, alert_enabled = true 
      WHERE id = $2 
      RETURNING id, email, alert_enabled
    `;
    const result = await pool.query(query, [email, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error('Error subscribing to alerts:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  sendLowStockAlert,
  checkInventoryAndAlert,
  triggerInventoryAlert,
  getLowStockProducts,
  subscribeToAlerts
};
