const pool = require('../db');

// Get all orders
const getOrders = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single order
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create order
const createOrder = async (req, res) => {
  try {
    // user_id should come from authenticated token
    const user_id = req.user?.id;
    const { total_amount, status, items } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'Invalid user' });
    }

    const result = await pool.query(
      'INSERT INTO orders (user_id, total_amount, items, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [user_id, total_amount, items || '', status || 'pending']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('createOrder error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// Update order
const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { total_amount, status, items } = req.body;
    const result = await pool.query(
      'UPDATE orders SET total_amount = $1, items = $2, status = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [total_amount, items || '', status, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete order
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM orders WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder
};
