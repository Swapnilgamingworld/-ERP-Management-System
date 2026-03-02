import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import apiClient from '../services/apiClient';
import './Users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/users');
      setUsers(response.data);
    } catch (error) {
      alert('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setEditData({ ...user });
  };

  const handleSave = async (id) => {
    try {
      await apiClient.put(`/users/${id}`, editData);
      alert('User updated successfully');
      fetchUsers();
      setEditingId(null);
    } catch (error) {
      alert('Failed to update user');
    }
  };

  const handleChangeRole = async (id, newRole) => {
    try {
      await apiClient.put(`/users/${id}/role`, { role: newRole });
      alert('User role updated successfully');
      fetchUsers();
    } catch (error) {
      alert('Failed to change role');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await apiClient.delete(`/users/${id}`);
        alert('User deleted successfully');
        fetchUsers();
      } catch (error) {
        alert('Failed to delete user');
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="users-container">
        <div className="users-header">
          <h1>User Management</h1>
          <p>Manage system users and their roles</p>
        </div>

        {loading ? (
          <p className="loading">Loading users...</p>
        ) : (
          <div className="users-table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>No users found</td>
                  </tr>
                ) : (
                  users.map(user => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>
                        {editingId === user.id ? (
                          <input
                            type="text"
                            value={editData.name}
                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                          />
                        ) : (
                          user.name
                        )}
                      </td>
                      <td>
                        {editingId === user.id ? (
                          <input
                            type="email"
                            value={editData.email}
                            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                          />
                        ) : (
                          user.email
                        )}
                      </td>
                      <td>
                        <select
                          value={user.role}
                          onChange={(e) => handleChangeRole(user.id, e.target.value)}
                          className={`role-select role-${user.role}`}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                          <option value="manager">Manager</option>
                        </select>
                      </td>
                      <td>{new Date(user.created_at).toLocaleDateString()}</td>
                      <td>
                        {editingId === user.id ? (
                          <>
                            <button onClick={() => handleSave(user.id)} className="save-btn">Save</button>
                            <button onClick={() => setEditingId(null)} className="cancel-btn">Cancel</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEdit(user)} className="edit-btn">Edit</button>
                            <button onClick={() => handleDelete(user.id)} className="delete-btn">Delete</button>
                          </>
                        )}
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

export default Users;
