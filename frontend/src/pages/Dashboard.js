import React, { useEffect, useState } from 'react';
import apiClient from '../services/apiClient';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const productsRes = await apiClient.get('/products');
        const ordersRes = await apiClient.get('/orders');
        
        setStats({
          totalProducts: productsRes.data.length,
          totalOrders: ordersRes.data.length,
          totalRevenue: ordersRes.data.reduce((sum, order) => {
            const amt = parseFloat(order.total_amount);
            return sum + (isNaN(amt) ? 0 : amt);
          }, 0)
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}!</h1>
        <p>Here's your business overview</p>
      </div>

      {loading ? (
        <p className="loading">Loading dashboard...</p>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>Total Products</h3>
              <p className="stat-value">{stats.totalProducts}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <h3>Total Orders</h3>
              <p className="stat-value">{stats.totalOrders}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>Total Revenue</h3>
              <p className="stat-value">₹{typeof stats.totalRevenue === 'number' ? stats.totalRevenue.toFixed(2) : '0.00'}</p>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <a href="/products" className="action-btn">Add Product</a>
          <a href="/orders" className="action-btn">Create Order</a>
          <a href="/inventory" className="action-btn">Check Inventory</a>
          <a href="/reports" className="action-btn">View Reports</a>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
