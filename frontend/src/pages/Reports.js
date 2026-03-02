import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getOrders } from '../services/orderService';
import { getProducts } from '../services/productService';
import { exportReport } from '../services/reportService';
import './Reports.css';

function Reports() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('summary');

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        getOrders(),
        getProducts()
      ]);

      const orders = ordersRes.data;
      const products = productsRes.data;

      const completedOrders = orders.filter(o => o.status === 'completed');
      const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total_amount, 0);
      const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

      const lowStockProducts = products.filter(p => p.quantity <= 10 && p.quantity > 0);
      const outOfStockProducts = products.filter(p => p.quantity === 0);

      setReportData({
        totalOrders: orders.length,
        completedOrders: completedOrders.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
        totalRevenue,
        averageOrderValue,
        totalProducts: products.length,
        lowStockProducts,
        outOfStockProducts,
        totalInventoryValue: products.reduce((sum, p) => sum + (p.price * p.quantity), 0)
      });
    } catch (error) {
      alert('Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const csvContent = generateCSV();
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute('download', `erp-report-${new Date().toISOString()}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadExport = async (format) => {
    try {
      const response = await exportReport(format);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `erp-report-${new Date().toISOString()}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('export failed', err);
      alert('Failed to download report');
    }
  };

  const generateCSV = () => {
    let csv = 'ERP System Report\n\n';
    csv += `Generated on: ${new Date().toLocaleString()}\n\n`;
    csv += 'ORDERS SUMMARY\n';
    csv += `Total Orders,${reportData.totalOrders}\n`;
    csv += `Completed Orders,${reportData.completedOrders}\n`;
    csv += `Pending Orders,${reportData.pendingOrders}\n`;
    csv += `Cancelled Orders,${reportData.cancelledOrders}\n`;
    csv += `Total Revenue,${reportData.totalRevenue}\n`;
    csv += `Average Order Value,${reportData.averageOrderValue}\n\n`;
    csv += 'INVENTORY SUMMARY\n';
    csv += `Total Products,${reportData.totalProducts}\n`;
    csv += `Low Stock Items,${reportData.lowStockProducts.length}\n`;
    csv += `Out of Stock Items,${reportData.outOfStockProducts.length}\n`;
    csv += `Total Inventory Value,${reportData.totalInventoryValue}\n`;
    return csv;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="reports-container">
          <p className="loading">Loading reports...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="reports-container">
        <div className="reports-header">          {/* banner image pulled dynamically from Unsplash keywords */}
          <img
            src="https://source.unsplash.com/1600x300/?business,analytics"
            alt="Analytics banner"
            className="reports-banner"
          />          <h1>Business Reports</h1>
          <div className="download-group">
            <button onClick={() => downloadCSV()} className="download-btn">📥 Download CSV</button>
            <button onClick={() => downloadExport('xlsx')} className="download-btn">📥 Download Excel</button>
            <button onClick={() => downloadExport('pdf')} className="download-btn">📥 Download PDF</button>
          </div>
        </div>

        <div className="report-tabs">
          <button
            className={reportType === 'summary' ? 'active' : ''}
            onClick={() => setReportType('summary')}
          >
            Summary
          </button>
          <button
            className={reportType === 'orders' ? 'active' : ''}
            onClick={() => setReportType('orders')}
          >
            Orders
          </button>
          <button
            className={reportType === 'inventory' ? 'active' : ''}
            onClick={() => setReportType('inventory')}
          >
            Inventory
          </button>
        </div>

        {reportType === 'summary' && (
          <div className="report-section">
            <h2>Business Summary</h2>
            <div className="report-grid">
              <div className="report-card">
                <img className="card-icon" src="/images/orders.svg" alt="Orders" />
                <h3><img className="heading-icon" src="/images/orders.svg" alt="Orders"/> Orders</h3>
                <p className="metric">{reportData.totalOrders}</p>
                <div className="sub-metrics">
                  <span>✓ Completed: {reportData.completedOrders}</span>
                  <span>⏳ Pending: {reportData.pendingOrders}</span>
                  <span>✗ Cancelled: {reportData.cancelledOrders}</span>
                </div>
              </div>

              <div className="report-card">
                <img className="card-icon" src="/images/revenue.svg" alt="Revenue" />
                <h3><img className="heading-icon" src="/images/revenue.svg" alt="Revenue"/> Revenue</h3>
                <p className="metric metric-currency">₹{reportData.totalRevenue.toFixed(2)}</p>
                <div className="sub-metrics">
                  <span>Average Order: ₹{reportData.averageOrderValue.toFixed(2)}</span>
                </div>
              </div>

              <div className="report-card">
                <img className="card-icon" src="/images/products.svg" alt="Products" />
                <h3><img className="heading-icon" src="/images/products.svg" alt="Products"/> Products</h3>
                <p className="metric">{reportData.totalProducts}</p>
                <div className="sub-metrics">
                  <span>⚠ Low Stock: {reportData.lowStockProducts.length}</span>
                  <span>✗ Out of Stock: {reportData.outOfStockProducts.length}</span>
                </div>
              </div>

              <div className="report-card">
                <img className="card-icon" src="/images/inventory.svg" alt="Inventory" />
                <h3><img className="heading-icon" src="/images/inventory.svg" alt="Inventory"/> Inventory Value</h3>
                <p className="metric metric-currency">₹{reportData.totalInventoryValue.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        {reportType === 'orders' && (
          <div className="report-section">
            <h2>Orders Report</h2>
            <div className="report-details">
              <div className="detail-item">
                <span>Total Orders:</span>
                <strong>{reportData.totalOrders}</strong>
              </div>
              <div className="detail-item">
                <span>Completed:</span>
                <strong className="success">{reportData.completedOrders}</strong>
              </div>
              <div className="detail-item">
                <span>Pending:</span>
                <strong className="warning">{reportData.pendingOrders}</strong>
              </div>
              <div className="detail-item">
                <span>Cancelled:</span>
                <strong className="danger">{reportData.cancelledOrders}</strong>
              </div>
              <div className="detail-item">
                <span>Total Revenue:</span>
                <strong className="success">₹{reportData.totalRevenue.toFixed(2)}</strong>
              </div>
              <div className="detail-item">
                <span>Average Order Value:</span>
                <strong>₹{reportData.averageOrderValue.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        )}

        {reportType === 'inventory' && (
          <div className="report-section">
            <h2>Inventory Report</h2>
            <div className="report-details">
              <div className="detail-item">
                <span>Total Products:</span>
                <strong>{reportData.totalProducts}</strong>
              </div>
              <div className="detail-item">
                <span>Low Stock Items:</span>
                <strong className="warning">{reportData.lowStockProducts.length}</strong>
              </div>
              <div className="detail-item">
                <span>Out of Stock:</span>
                <strong className="danger">{reportData.outOfStockProducts.length}</strong>
              </div>
              <div className="detail-item">
                <span>Total Inventory Value:</span>
                <strong className="success">₹{reportData.totalInventoryValue.toFixed(2)}</strong>
              </div>
            </div>

            {reportData.lowStockProducts.length > 0 && (
              <div className="inventory-alert">
                <h4>⚠ Low Stock Items</h4>
                <ul>
                  {reportData.lowStockProducts.map(p => (
                    <li key={p.id}>{p.name} - {p.quantity} units left</li>
                  ))}
                </ul>
              </div>
            )}

            {reportData.outOfStockProducts.length > 0 && (
              <div className="inventory-alert danger">
                <h4>✗ Out of Stock Items</h4>
                <ul>
                  {reportData.outOfStockProducts.map(p => (
                    <li key={p.id}>{p.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default Reports;
