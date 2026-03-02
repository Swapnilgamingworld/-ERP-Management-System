import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import axios from 'axios';
import './AnalyticsDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [productSales, setProductSales] = useState([]);
  const [userActivity, setUserActivity] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [dashRes, trendRes, prodRes, userRes, statusRes, invRes] = await Promise.all([
        axios.get('/api/analytics/dashboard'),
        axios.get('/api/analytics/revenue-trend'),
        axios.get('/api/analytics/product-sales'),
        axios.get('/api/analytics/user-activity'),
        axios.get('/api/analytics/order-status'),
        axios.get('/api/analytics/inventory')
      ]);

      setAnalytics(dashRes.data);
      setRevenueTrend(trendRes.data);
      setProductSales(prodRes.data);
      setUserActivity(userRes.data);
      setOrderStatus(statusRes.data);
      setInventory(invRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!analytics) return <div>No data available</div>;

  return (
    <div className="analytics-dashboard">
      <h1>Admin Analytics Dashboard</h1>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <p className="metric-value">${analytics.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="metric-card">
          <h3>Total Orders</h3>
          <p className="metric-value">{analytics.totalOrders}</p>
        </div>
        <div className="metric-card">
          <h3>Total Products</h3>
          <p className="metric-value">{analytics.totalProducts}</p>
        </div>
        <div className="metric-card">
          <h3>Total Users</h3>
          <p className="metric-value">{analytics.totalUsers}</p>
        </div>
        <div className="metric-card">
          <h3>Avg Order Value</h3>
          <p className="metric-value">${analytics.averageOrderValue.toFixed(2)}</p>
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <div className="chart-section">
        <h2>Revenue Trend (12 Months)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueTrend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#8884d8"
              name="Revenue ($)"
            />
            <Line
              type="monotone"
              dataKey="orderCount"
              stroke="#82ca9d"
              name="Orders"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Product Sales Chart */}
      <div className="chart-section">
        <h2>Top 10 Product Sales</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={productSales}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="productName" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalSales" fill="#8884d8" name="Total Sales ($)" />
            <Bar dataKey="orderCount" fill="#82ca9d" name="Orders" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Order Status Distribution */}
      <div className="chart-section half-width">
        <h2>Order Status Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={orderStatus}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, count }) => `${name}: ${count}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="count"
            >
              {orderStatus.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Top Users Activity */}
      <div className="table-section">
        <h2>Top 10 Users by Spending</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Orders</th>
              <th>Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {userActivity.map((user) => (
              <tr key={user.userId}>
                <td>{user.username}</td>
                <td>{user.orderCount}</td>
                <td>${user.totalSpent.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Inventory Value */}
      {inventory && (
        <div className="table-section">
          <h2>Inventory Value</h2>
          <div className="inventory-summary">
            <p>
              <strong>Total Inventory Value:</strong> $
              {inventory.totalInventoryValue.toFixed(2)}
            </p>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total Value</th>
              </tr>
            </thead>
            <tbody>
              {inventory.products.slice(0, 15).map((product) => (
                <tr key={product.productName}>
                  <td>{product.productName}</td>
                  <td>{product.quantity}</td>
                  <td>${product.price.toFixed(2)}</td>
                  <td>${product.totalValue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
