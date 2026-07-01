import { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    dailyRevenue: 0,
    activeOrders: 0,
    totalOrdersToday: 0,
    bestSellingItems: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await orderAPI.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`;
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card revenue">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Daily Revenue</h3>
            <p className="stat-value">{formatCurrency(stats.dailyRevenue)}</p>
          </div>
        </div>
        
        <div className="stat-card orders">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>Active Orders</h3>
            <p className="stat-value">{stats.activeOrders}</p>
          </div>
        </div>
        
        <div className="stat-card total">
          <div className="stat-icon">🧾</div>
          <div className="stat-content">
            <h3>Total Orders Today</h3>
            <p className="stat-value">{stats.totalOrdersToday}</p>
          </div>
        </div>
      </div>

      <div className="best-selling-section">
        <h2>🏆 Best Selling Items</h2>
        {stats.bestSellingItems.length > 0 ? (
          <div className="best-selling-list">
            {stats.bestSellingItems.map((item, index) => (
              <div key={index} className="best-selling-item">
                <span className="rank">#{index + 1}</span>
                <span className="item-name">{item.name}</span>
                <span className="item-quantity">{item.quantity} sold</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No orders yet today</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
