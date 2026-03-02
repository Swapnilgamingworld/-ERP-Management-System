import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';
import './Payment.css';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

const StripePaymentForm = ({ orderId, amount, onPaymentComplete }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Create payment intent
      const { data } = await axios.post('/api/payments/stripe/create-intent', {
        amount,
        orderId
      });

      // Confirm with Stripe
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)
        }
      });

      if (result.error) {
        setError(result.error.message);
      } else if (result.paymentIntent.status === 'succeeded') {
        // Confirm on backend
        await axios.post('/api/payments/stripe/confirm', {
          paymentIntentId: result.paymentIntent.id,
          orderId
        });
        onPaymentComplete(true);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <h3>Credit/Debit Card Payment</h3>
      <div className="card-element">
        <CardElement />
      </div>
      {error && <div className="error-message">{error}</div>}
      <button type="submit" disabled={!stripe || loading}>
        {loading ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
      </button>
    </form>
  );
};

const PaymentComponent = ({ orderId, amount, onPaymentComplete }) => {
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePayPalPayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.post('/api/payments/paypal/create', {
        amount,
        orderId,
        returnUrl: `${window.location.origin}/orders`,
        cancelUrl: `${window.location.origin}/orders`
      });

      if (data.approvalUrl) {
        window.location.href = data.approvalUrl;
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
    setLoading(false);
  };

  return (
    <div className="payment-container">
      <h2>Complete Payment</h2>
      <div className="payment-methods">
        <label className="method-option">
          <input
            type="radio"
            value="stripe"
            checked={paymentMethod === 'stripe'}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          <span>Stripe (Card)</span>
        </label>
        <label className="method-option">
          <input
            type="radio"
            value="paypal"
            checked={paymentMethod === 'paypal'}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          <span>PayPal</span>
        </label>
      </div>

      {error && <div className="error-message">{error}</div>}

      {paymentMethod === 'stripe' && (
        <Elements stripe={stripePromise}>
          <StripePaymentForm
            orderId={orderId}
            amount={amount}
            onPaymentComplete={onPaymentComplete}
          />
        </Elements>
      )}

      {paymentMethod === 'paypal' && (
        <button
          className="paypal-button"
          onClick={handlePayPalPayment}
          disabled={loading}
        >
          {loading ? 'Connecting to PayPal...' : 'Pay with PayPal'}
        </button>
      )}
    </div>
  );
};

export default PaymentComponent;
