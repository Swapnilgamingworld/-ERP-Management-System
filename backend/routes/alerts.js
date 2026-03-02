const express = require('express');
const alertController = require('../controllers/alertController');
const auth = require('../middleware/auth');

const router = express.Router();

// Get low stock products
router.get('/low-stock', auth, alertController.getLowStockProducts);

// Trigger manual alert
router.post('/trigger/:productId', auth, alertController.triggerInventoryAlert);

// Subscribe to alerts
router.post('/subscribe', auth, alertController.subscribeToAlerts);

module.exports = router;
