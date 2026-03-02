import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './InventoryAlerts.css';

const InventoryAlerts = () => {
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [threshold, setThreshold] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    fetchLowStockProducts();
  }, []);

  const fetchLowStockProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/alerts/low-stock');
      setLowStockProducts(response.data.lowStockProducts);
      setThreshold(response.data.threshold);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load low stock products');
    } finally {
      setLoading(false);
    }
  };

  const handleManualAlert = async (productId) => {
    try {
      const response = await axios.post(`/api/alerts/trigger/${productId}`);
      setSuccess(response.data.message);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send alert');
    }
  };

  const handleEmailSubscribe = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }

    try {
      setSubscribing(true);
      const response = await axios.post('/api/alerts/subscribe', { email });
      setSuccess('Successfully subscribed to alerts!');
      setEmail('');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) return <div className="loading">Loading inventory alerts...</div>;

  return (
    <div className="inventory-alerts">
      <h1>Inventory Alerts</h1>

      {/* Alert Email Subscription */}
      <div className="email-subscription-section">
        <h2>Email Notifications</h2>
        <p>Get notified when products fall below the threshold ({threshold} units)</p>
        <div className="subscription-form">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={subscribing}
          />
          <button onClick={handleEmailSubscribe} disabled={subscribing}>
            {subscribing ? 'Subscribing...' : 'Subscribe'}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Low Stock Products Table */}
      <div className="alerts-table-section">
        <h2>
          Low Stock Products ({lowStockProducts.length}{' '}
          {lowStockProducts.length === 1 ? 'item' : 'items'})
        </h2>

        {lowStockProducts.length === 0 ? (
          <div className="no-alerts">
            <p>✓ All products are well-stocked!</p>
          </div>
        ) : (
          <table className="alerts-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Current Quantity</th>
                <th>Threshold</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((product) => (
                <tr key={product.id} className="alert-row">
                  <td className="product-name">{product.name}</td>
                  <td>
                    <span className="quantity-badge">{product.quantity}</span>
                  </td>
                  <td>{threshold}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        product.quantity <= 5 ? 'critical' : 'warning'
                      }`}
                    >
                      {product.quantity <= 5 ? '🔴 Critical' : '🟡 Low'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="send-alert-btn"
                      onClick={() => handleManualAlert(product.id)}
                    >
                      Send Alert
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Alert Statistics */}
      <div className="alert-stats">
        <div className="stat-card critical">
          <h3>Critical Low Stock</h3>
          <p className="stat-number">
            {lowStockProducts.filter((p) => p.quantity <= 5).length}
          </p>
        </div>
        <div className="stat-card warning">
          <h3>Low Stock Warning</h3>
          <p className="stat-number">
            {lowStockProducts.filter((p) => p.quantity > 5 && p.quantity <= threshold)
              .length}
          </p>
        </div>
        <div className="stat-card info">
          <h3>Alert Threshold</h3>
          <p className="stat-number">{threshold} units</p>
        </div>
      </div>
    </div>
  );
};

export default InventoryAlerts;
