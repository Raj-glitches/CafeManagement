import { useState, useEffect } from 'react';
import { orderAPI, menuAPI, billAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cart, setCart] = useState([]);
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const status = statusFilter === 'All' ? '' : statusFilter;
      const data = await orderAPI.getAll(status);
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const data = await menuAPI.getAll();
      setMenuItems(data.filter(item => item.available));
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Please add items to the order');
      return;
    }

    try {
      const orderData = {
        items: cart.map(item => ({
          _id: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        paymentMethod: 'Cash'
      };
      await orderAPI.create(orderData);
      setShowNewOrderModal(false);
      setCart([]);
      fetchOrders();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, { status });
      fetchOrders();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleGenerateBill = async (order) => {
    try {
      await billAPI.generate({ orderId: order._id });
      setShowBillModal(false);
      fetchOrders();
      alert('Bill generated successfully!');
    } catch (error) {
      alert(error.message);
    }
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c._id === item._id);
    if (existing) {
      setCart(cart.map(c => 
        c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(c => c._id !== itemId));
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map(c => c._id === itemId ? { ...c, quantity } : c));
    }
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const getCartTax = () => {
    return Math.round(getCartTotal() * 0.1);
  };

  const getCartGrandTotal = () => {
    return getCartTotal() + getCartTax();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'Preparing': return 'status-preparing';
      case 'Completed': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h1>Order Management</h1>
        <button className="new-order-btn" onClick={() => setShowNewOrderModal(true)}>
          + New Order
        </button>
      </div>

      <div className="status-filter">
        {['All', 'Pending', 'Preparing', 'Completed', 'Cancelled'].map(status => (
          <button
            key={status}
            className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="orders-list">
          {orders.length === 0 ? (
            <p className="no-data">No orders found</p>
          ) : (
            orders.map(order => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <span className="order-number">{order.orderNumber}</span>
                  <span className={`status-badge ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="order-items">
                  {order.items.map((item, index) => (
                    <span key={index} className="item-tag">
                      {item.quantity}x {item.name}
                    </span>
                  ))}
                </div>
                <div className="order-footer">
                  <div className="order-info">
                    <span>Total: ₹{order.total}</span>
                    <span>Payment: {order.paymentStatus}</span>
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="order-actions">
                    {order.status === 'Pending' && (
                      <button 
                        className="start-btn"
                        onClick={() => handleUpdateStatus(order._id, 'Preparing')}
                      >
                        Start Preparing
                      </button>
                    )}
                    {order.status === 'Preparing' && (
                      <button 
                        className="complete-btn"
                        onClick={() => handleUpdateStatus(order._id, 'Completed')}
                      >
                        Mark Completed
                      </button>
                    )}
                    {order.paymentStatus !== 'Paid' && order.status !== 'Cancelled' && (
                      <button 
                        className="bill-btn"
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowBillModal(true);
                        }}
                      >
                        Generate Bill
                      </button>
                    )}
                    {(isAdmin() || order.status === 'Pending') && order.status !== 'Completed' && (
                      <button 
                        className="cancel-btn"
                        onClick={() => handleUpdateStatus(order._id, 'Cancelled')}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* New Order Modal */}
      {showNewOrderModal && (
        <div className="modal-overlay" onClick={() => setShowNewOrderModal(false)}>
          <div className="modal large" onClick={e => e.stopPropagation()}>
            <h2>Create New Order</h2>
            <div className="order-modal-content">
              <div className="menu-section">
                <h3>Menu Items</h3>
                <div className="menu-items-grid">
                  {menuItems.map(item => (
                    <div 
                      key={item._id} 
                      className="menu-item-btn"
                      onClick={() => addToCart(item)}
                    >
                      <span className="item-name">{item.name}</span>
                      <span className="item-price">₹{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="cart-section">
                <h3>Cart</h3>
                {cart.length === 0 ? (
                  <p className="empty-cart">Cart is empty</p>
                ) : (
                  <>
                    <div className="cart-items">
                      {cart.map(item => (
                        <div key={item._id} className="cart-item">
                          <span>{item.name}</span>
                          <div className="quantity-controls">
                            <button onClick={() => updateCartQuantity(item._id, item.quantity - 1)}>-</button>
                            <span>{item.quantity}</span>
                            <button onClick={() => updateCartQuantity(item._id, item.quantity + 1)}>+</button>
                          </div>
                          <span>₹{item.price * item.quantity}</span>
                          <button className="remove-btn" onClick={() => removeFromCart(item._id)}>×</button>
                        </div>
                      ))}
                    </div>
                    <div className="cart-totals">
                      <div className="total-row">
                        <span>Subtotal:</span>
                        <span>₹{getCartTotal()}</span>
                      </div>
                      <div className="total-row">
                        <span>Tax (10%):</span>
                        <span>₹{getCartTax()}</span>
                      </div>
                      <div className="total-row grand">
                        <span>Total:</span>
                        <span>₹{getCartGrandTotal()}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowNewOrderModal(false)}>Cancel</button>
              <button className="submit-btn" onClick={handleCreateOrder}>Create Order</button>
            </div>
          </div>
        </div>
      )}

      {/* Bill Generation Modal */}
      {showBillModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowBillModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Generate Bill</h2>
            <div className="bill-preview">
              <p><strong>Order:</strong> {selectedOrder.orderNumber}</p>
              <p><strong>Items:</strong></p>
              <ul>
                {selectedOrder.items.map((item, index) => (
                  <li key={index}>{item.quantity}x {item.name} - ₹{item.price * item.quantity}</li>
                ))}
              </ul>
              <p><strong>Subtotal:</strong> ₹{selectedOrder.subtotal}</p>
              <p><strong>Tax:</strong> ₹{selectedOrder.tax}</p>
              <p><strong>Total:</strong> ₹{selectedOrder.total}</p>
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowBillModal(false)}>Cancel</button>
              <button className="submit-btn" onClick={() => handleGenerateBill(selectedOrder)}>
                Generate & Pay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
