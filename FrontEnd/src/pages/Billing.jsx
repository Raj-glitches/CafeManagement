import { useState, useEffect } from 'react';
import { billAPI, orderAPI } from '../services/api';
import './Billing.css';

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const data = await billAPI.getAll();
      setBills(data);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`;
  };

  return (
    <div className="billing-page">
      <div className="billing-header">
        <h1>Billing & Payments</h1>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="bills-container">
          {bills.length === 0 ? (
            <div className="no-bills">
              <p>No bills found</p>
            </div>
          ) : (
            bills.map(bill => (
              <div 
                key={bill._id} 
                className="bill-card"
                onClick={() => setSelectedBill(selectedBill?._id === bill._id ? null : bill)}
              >
                <div className="bill-header">
                  <span className="bill-number">{bill.billNumber}</span>
                  <span className={`payment-status ${bill.paymentStatus.toLowerCase()}`}>
                    {bill.paymentStatus}
                  </span>
                </div>
                
                <div className="bill-details">
                  <div className="bill-row">
                    <span>Order:</span>
                    <span>{bill.order?.orderNumber || 'N/A'}</span>
                  </div>
                  <div className="bill-row">
                    <span>Date:</span>
                    <span>{formatDate(bill.generatedAt)}</span>
                  </div>
                  <div className="bill-row">
                    <span>Payment Method:</span>
                    <span>{bill.paymentMethod}</span>
                  </div>
                </div>

                {selectedBill?._id === bill._id && (
                  <div className="bill-items">
                    <h4>Items</h4>
                    {bill.items?.map((item, index) => (
                      <div key={index} className="bill-item-row">
                        <span>{item.quantity}x {item.name}</span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                    <div className="bill-totals">
                      <div className="total-row">
                        <span>Subtotal:</span>
                        <span>₹{bill.subtotal}</span>
                      </div>
                      <div className="total-row">
                        <span>Tax ({bill.taxRate}%):</span>
                        <span>₹{bill.taxAmount}</span>
                      </div>
                      <div className="total-row grand">
                        <span>Total:</span>
                        <span>₹{bill.total}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bill-footer">
                  <span className="bill-total">Total: {formatCurrency(bill.total)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Billing;
