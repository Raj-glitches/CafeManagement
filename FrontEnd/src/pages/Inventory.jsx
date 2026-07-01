import { useState, useEffect } from 'react';
import { inventoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Inventory.css';

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [restockingItem, setRestockingItem] = useState(null);
  const [restockQuantity, setRestockQuantity] = useState('');
  const { isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    category: 'Coffee',
    quantity: '',
    unit: 'kg',
    lowStockThreshold: '10',
    price: ''
  });

  useEffect(() => {
    fetchCategories();
    fetchItems();
    fetchLowStockItems();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const cats = ['All', 'Coffee', 'Milk', 'Sugar', 'Flour', 'Eggs', 'Butter', 'Spices', 'Other'];
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      const category = selectedCategory === 'All' ? '' : selectedCategory;
      const data = await inventoryAPI.getAll(category);
      setItems(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLowStockItems = async () => {
    try {
      const data = await inventoryAPI.getLowStock();
      setLowStockItems(data);
    } catch (error) {
      console.error('Error fetching low stock items:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await inventoryAPI.update(editingItem._id, formData);
      } else {
        await inventoryAPI.create(formData);
      }
      setShowModal(false);
      setEditingItem(null);
      setFormData({ name: '', category: 'Coffee', quantity: '', unit: 'kg', lowStockThreshold: '10', price: '' });
      fetchItems();
      fetchLowStockItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      lowStockThreshold: item.lowStockThreshold,
      price: item.price
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await inventoryAPI.delete(id);
        fetchItems();
        fetchLowStockItems();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleRestock = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.restock(restockingItem._id, parseInt(restockQuantity));
      setShowRestockModal(false);
      setRestockingItem(null);
      setRestockQuantity('');
      fetchItems();
      fetchLowStockItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const openRestockModal = (item) => {
    setRestockingItem(item);
    setShowRestockModal(true);
  };

  const openModal = () => {
    setEditingItem(null);
    setFormData({ name: '', category: 'Coffee', quantity: '', unit: 'kg', lowStockThreshold: '10', price: '' });
    setShowModal(true);
  };

  return (
    <div className="inventory-page">
      <div className="inventory-header">
        <h1>Inventory Management</h1>
        {isAdmin() && (
          <button className="add-btn" onClick={openModal}>+ Add Item</button>
        )}
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="low-stock-alert">
          <h3>⚠️ Low Stock Alert</h3>
          <div className="alert-items">
            {lowStockItems.map(item => (
              <span key={item._id} className="alert-item">
                {item.name}: {item.quantity} {item.unit}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="category-filter">
        {categories.map(cat => (
          <button
            key={cat}
            className={`cat-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="inventory-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Threshold</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item._id} className={item.quantity <= item.lowStockThreshold ? 'low-stock' : ''}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td className="quantity">{item.quantity}</td>
                  <td>{item.unit}</td>
                  <td>{item.lowStockThreshold}</td>
                  <td>₹{item.price}</td>
                  <td className="actions">
                    <button className="restock-btn" onClick={() => openRestockModal(item)}>
                      Restock
                    </button>
                    {isAdmin() && (
                      <>
                        <button className="edit-btn" onClick={() => handleEdit(item)}>Edit</button>
                        <button className="delete-btn" onClick={() => handleDelete(item._id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <p className="no-data">No inventory items found</p>}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Coffee">Coffee</option>
                  <option value="Milk">Milk</option>
                  <option value="Sugar">Sugar</option>
                  <option value="Flour">Flour</option>
                  <option value="Eggs">Eggs</option>
                  <option value="Butter">Butter</option>
                  <option value="Spices">Spices</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                    required
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <select
                    value={formData.unit}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="l">l</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs</option>
                    <option value="dozen">dozen</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Low Stock Threshold</label>
                  <input
                    type="number"
                    value={formData.lowStockThreshold}
                    onChange={e => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                    min="0"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="cancel-btn">Cancel</button>
                <button type="submit" className="submit-btn">{editingItem ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {showRestockModal && restockingItem && (
        <div className="modal-overlay" onClick={() => setShowRestockModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Restock Item</h2>
            <p className="restock-info">
              <strong>{restockingItem.name}</strong><br />
              Current: {restockingItem.quantity} {restockingItem.unit}
            </p>
            <form onSubmit={handleRestock}>
              <div className="form-group">
                <label>Add Quantity</label>
                <input
                  type="number"
                  value={restockQuantity}
                  onChange={e => setRestockQuantity(e.target.value)}
                  required
                  min="1"
                  placeholder="Enter quantity to add"
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowRestockModal(false)} className="cancel-btn">Cancel</button>
                <button type="submit" className="submit-btn">Restock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
