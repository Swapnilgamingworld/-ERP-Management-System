const express = require('express');
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder
} = require('../controllers/orderController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getOrders);
router.get('/:id', getOrderById);

// Protected routes
router.post('/', authMiddleware, createOrder);
router.put('/:id', authMiddleware, updateOrder);
router.delete('/:id', authMiddleware, deleteOrder);

module.exports = router;
