const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

const router = express.Router();

// Analytics dashboard endpoints
router.get('/dashboard', auth, analyticsController.getDashboardAnalytics);
router.get('/revenue-trend', auth, analyticsController.getRevenueTrend);
router.get('/product-sales', auth, analyticsController.getProductSalesData);
router.get('/user-activity', auth, analyticsController.getUserActivityData);
router.get('/order-status', auth, analyticsController.getOrderStatusDistribution);
router.get('/inventory', auth, analyticsController.getInventoryAnalytics);

module.exports = router;
