const express = require('express');
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');

const router = express.Router();

// Stripe routes
router.post('/stripe/create-intent', auth, paymentController.createStripePayment);
router.post('/stripe/confirm', auth, paymentController.confirmStripePayment);

// PayPal routes
router.post('/paypal/create', auth, paymentController.createPayPalPayment);
router.post('/paypal/execute', auth, paymentController.executePayPalPayment);

// Payment status
router.get('/status/:orderId', auth, paymentController.getPaymentStatus);

module.exports = router;
