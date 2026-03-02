import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getProducts } from '../services/productService';
import './Inventory.css';

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await getProducts();
      setInventory(response.data);
    } catch (error) {
      alert('Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (quantity) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= 10) return 'low-stock';
    return 'in-stock';
  };

  const filteredInventory = inventory.filter(item => {
    if (filter === 'low') return item.quantity <= 10 && item.quantity > 0;
    if (filter === 'out') return item.quantity === 0;
    return true;
  });

  const stats = {
    totalProducts: inventory.length,
    lowStock: inventory.filter(i => i.quantity <= 10 && i.quantity > 0).length,
    outOfStock: inventory.filter(i => i.quantity === 0).length,
    totalValue: inventory.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  };

  return (
    <>
      <Navbar />
      <div className="inventory-container">
        <div className="inventory-header">
          <h1>Inventory Management</h1>
        </div>

        <div className="inventory-stats">
          <div className="stat-box">
            <h3>Total Products</h3>
            <p className="num">{stats.totalProducts}</p>
          </div>
          <div className="stat-box">
            <h3>Low Stock Items</h3>
            <p className="num warning">{stats.lowStock}</p>
          </div>
          <div className="stat-box">
            <h3>Out of Stock</h3>
            <p className="num danger">{stats.outOfStock}</p>
          </div>
          <div className="stat-box">
            <h3>Total Inventory Value</h3>
            <p className="num">₹{stats.totalValue.toFixed(2)}</p>
          </div>
        </div>

        <div className="filter-section">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All Items ({inventory.length})
          </button>
          <button
            className={filter === 'low' ? 'active' : ''}
            onClick={() => setFilter('low')}
          >
            Low Stock ({stats.lowStock})
          </button>
          <button
            className={filter === 'out' ? 'active' : ''}
            onClick={() => setFilter('out')}
          >
            Out of Stock ({stats.outOfStock})
          </button>
        </div>

        {loading ? (
          <p className="loading">Loading inventory...</p>
        ) : (
          <div className="inventory-table-container">
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>No items found</td>
                  </tr>
                ) : (
                  filteredInventory.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.name}</td>
                      <td className="quantity">{item.quantity}</td>
                      <td>₹{item.price}</td>
                      <td>₹{(item.price * item.quantity).toFixed(2)}</td>
                      <td>
                        <span className={`inventory-status ${getStockStatus(item.quantity)}`}>
                          {getStockStatus(item.quantity) === 'in-stock' && '✓ In Stock'}
                          {getStockStatus(item.quantity) === 'low-stock' && '⚠ Low Stock'}
                          {getStockStatus(item.quantity) === 'out-of-stock' && '✗ Out of Stock'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default Inventory;
