import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getOrders, createOrder, updateOrder, deleteOrder } from '../services/orderService';
import './Management.css';

function Orders() {
  const user = JSON.parse(localStorage.getItem('user'));
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    user_id: user?.id || '',
    total_amount: '',
    items: '',
    status: 'pending'
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await getOrders();
      setOrders(response.data);
    } catch (error) {
      alert('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateOrder(editingId, formData);
        alert('Order updated successfully');
      } else {
        await createOrder(formData);
        alert('Order created successfully');
      }
      resetForm();
      fetchOrders();
    } catch (error) {
      alert('Failed to save order');
    }
  };

  const handleEdit = (order) => {
    setFormData(order);
    setEditingId(order.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await deleteOrder(id);
        alert('Order deleted successfully');
        fetchOrders();
      } catch (error) {
        alert('Failed to delete order');
      }
    }
  };

  const resetForm = () => {
    setFormData({ user_id: user?.id || '', total_amount: '', items: '', status: 'pending' });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <>
      <Navbar />
      <div className="management-container">
        <div className="management-header">
          <h1>Orders Management</h1>
          <button onClick={() => setShowForm(!showForm)} className="add-btn">
            {showForm ? 'Cancel' : '+ New Order'}
          </button>
        </div>

        {showForm && (
          <div className="form-card">
            <h3>{editingId ? 'Edit Order' : 'Create New Order'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.85rem', color: '#555' }}>
                  User ID: {user?.id || 'N/A'}
                </label>
              </div>
              <input
                type="number"
                name="total_amount"
                placeholder="Total Amount"
                value={formData.total_amount}
                onChange={handleChange}
                step="0.01"
                required
              />
              <textarea
                name="items"
                placeholder="Items to buy (comma separated or description)"
                value={formData.items}
                onChange={handleChange}
                rows="3"
              />
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button type="submit">{editingId ? 'Update' : 'Create'}</button>
            </form>
          </div>
        )}

        {loading ? (
          <p className="loading">Loading orders...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User ID</th>
                  <th>Amount</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>No orders found</td>
                  </tr>
                ) : (
                  orders.map(order => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.user_id}</td>
                      <td>₹{order.total_amount}</td>
                      <td title={order.items}>{order.items || '-'}</td>
                      <td><span className={`status ${order.status}`}>{order.status}</span></td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td>
                        <button onClick={() => handleEdit(order)} className="edit-btn">Edit</button>
                        <button onClick={() => handleDelete(order.id)} className="delete-btn">Delete</button>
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

export default Orders;
