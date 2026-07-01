import { useState, useEffect } from 'react';
import { menuAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Menu.css';

const Menu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const { isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Coffee',
    price: '',
    available: true
  });

  useEffect(() => {
    fetchCategories();
    fetchMenuItems();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const data = await menuAPI.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const category = selectedCategory === 'All' ? '' : selectedCategory;
      const data = await menuAPI.getAll(category);
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await menuAPI.update(editingItem._id, formData);
      } else {
        await menuAPI.create(formData);
      }
      setShowModal(false);
      setEditingItem(null);
      setFormData({ name: '', description: '', category: 'Coffee', price: '', available: true });
      fetchMenuItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price,
      available: item.available
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await menuAPI.delete(id);
        fetchMenuItems();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await menuAPI.update(item._id, { ...item, available: !item.available });
      fetchMenuItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const openModal = () => {
    setEditingItem(null);
    setFormData({ name: '', description: '', category: 'Coffee', price: '', available: true });
    setShowModal(true);
  };

  return (
    <div className="menu-page">
      <div className="menu-header">
        <h1>Menu Management</h1>
        {isAdmin() && (
          <button className="add-btn" onClick={openModal}>+ Add Item</button>
        )}
      </div>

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
        <div className="menu-grid">
          {menuItems.map(item => (
            <div key={item._id} className={`menu-card ${!item.available ? 'unavailable' : ''}`}>
              <div className="menu-card-header">
                <span className="category-badge">{item.category}</span>
                {!item.available && <span className="unavailable-badge">Unavailable</span>}
              </div>
              <h3>{item.name}</h3>
              <p className="description">{item.description}</p>
              <div className="menu-card-footer">
                <span className="price">₹{item.price}</span>
                <div className="actions">
                  {isAdmin() && (
                    <>
                      <button onClick={() => handleEdit(item)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDelete(item._id)} className="delete-btn">Delete</button>
                    </>
                  )}
                  {isAdmin() && (
                    <button 
                      onClick={() => toggleAvailability(item)} 
                      className={`toggle-btn ${item.available ? 'available' : 'unavailable'}`}
                    >
                      {item.available ? 'Mark Unavailable' : 'Mark Available'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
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
                  <option value="Snacks">Snacks</option>
                  <option value="Meals">Meals</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Desserts">Desserts</option>
                </select>
              </div>
              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  required
                  min="0"
                />
              </div>
              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={e => setFormData({ ...formData, available: e.target.checked })}
                  />
                  Available
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="cancel-btn">Cancel</button>
                <button type="submit" className="submit-btn">
                  {editingItem ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;
