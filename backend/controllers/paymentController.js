const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const paypal = require('paypal-rest-sdk');
const pool = require('../db');

// Configure PayPal
paypal.configure({
  mode: process.env.PAYPAL_MODE || 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_CLIENT_SECRET
});

// Create Stripe Payment Intent
const createStripePayment = async (req, res) => {
  try {
    const { amount, orderId, userId } = req.body;

    // Validate input
    if (!amount || !orderId) {
      return res.status(400).json({ error: 'Amount and Order ID required' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        orderId: orderId,
        userId: userId
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Confirm Stripe Payment
const confirmStripePayment = async (req, res) => {
  try {
    const { paymentIntentId, orderId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      // Update order with payment info
      const query = `
        UPDATE orders 
        SET payment_status = 'completed', payment_method = 'stripe', payment_id = $1
        WHERE id = $2
        RETURNING *
      `;
      const result = await pool.query(query, [paymentIntentId, orderId]);
      res.json({ success: true, order: result.rows[0] });
    } else {
      res.status(400).json({ error: 'Payment not completed' });
    }
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Create PayPal Payment
const createPayPalPayment = async (req, res) => {
  try {
    const { amount, orderId, userId, returnUrl, cancelUrl } = req.body;

    const payment = {
      intent: 'sale',
      payer: {
        payment_method: 'paypal'
      },
      transactions: [
        {
          amount: {
            total: amount.toString(),
            currency: 'USD',
            details: {
              subtotal: amount.toString()
            }
          },
          description: `Order #${orderId}`,
          item_list: {
            items: [
              {
                name: `Order #${orderId}`,
                quantity: '1',
                price: amount.toString(),
                currency: 'USD'
              }
            ]
          }
        }
      ],
      redirect_urls: {
        return_url: returnUrl || `${process.env.FRONTEND_URL}/payment-success`,
        cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/payment-cancel`
      }
    };

    paypal.payment.create(payment, (error, payment) => {
      if (error) {
        console.error('PayPal error:', error);
        return res.status(500).json({ error: error.message });
      } else {
        // Find approval URL
        const approvalUrl = payment.links.find(link => link.rel === 'approval_url');
        res.json({
          paymentId: payment.id,
          approvalUrl: approvalUrl ? approvalUrl.href : null
        });
      }
    });
  } catch (error) {
    console.error('PayPal payment error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Execute PayPal Payment
const executePayPalPayment = async (req, res) => {
  try {
    const { paymentId, payerId, orderId } = req.body;

    paypal.payment.execute(paymentId, { payer_id: payerId }, async (error, payment) => {
      if (error) {
        console.error('PayPal execute error:', error);
        return res.status(500).json({ error: error.message });
      } else {
        // Update order with payment info
        const query = `
          UPDATE orders 
          SET payment_status = 'completed', payment_method = 'paypal', payment_id = $1
          WHERE id = $2
          RETURNING *
        `;
        const result = await pool.query(query, [paymentId, orderId]);
        res.json({ success: true, order: result.rows[0] });
      }
    });
  } catch (error) {
    console.error('Payment execution error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get Payment Status
const getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const query = 'SELECT payment_status, payment_method, payment_id FROM orders WHERE id = $1';
    const result = await pool.query(query, [orderId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching payment status:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createStripePayment,
  confirmStripePayment,
  createPayPalPayment,
  executePayPalPayment,
  getPaymentStatus
};
