const Bill = require('../models/Bill');
const Order = require('../models/Order');
const Counter = require('../models/Counter');

// @desc    Get all bills
// @route   GET /api/bills
// @access  Private
const getBills = async (req, res) => {
  try {
    const { date } = req.query;
    let query = {};
    
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.generatedAt = { $gte: startOfDay, $lte: endOfDay };
    }
    
    const bills = await Bill.find(query)
      .populate('generatedBy', 'name')
      .populate('order')
      .sort({ generatedAt: -1 });
    res.json(bills);
  } catch (error) {
    console.error('Get bills error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single bill
// @route   GET /api/bills/:id
// @access  Private
const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('generatedBy', 'name')
      .populate('order');
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    
    res.json(bill);
  } catch (error) {
    console.error('Get bill error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get atomic bill number sequence
const getNextBillNumber = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'billNumber' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `BILL-${counter.seq.toString().padStart(6, '0')}`;
};

// @desc    Generate bill from order
// @route   POST /api/bills
// @access  Private
const generateBill = async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;

    // Only generate bill for non-Stripe flows (Stripe confirmation generates bill)
    if (paymentMethod === 'Stripe') {
      return res.status(400).json({ message: 'Stripe billing flow uses /api/payment/confirm' });
    }


    if (!orderId) {
      return res.status(400).json({ message: 'Please provide order ID' });
    }

    // Find the order
    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if bill already exists for this order
    const existingBill = await Bill.findOne({ order: orderId });
    if (existingBill) {
      return res.status(400).json({ message: 'Bill already generated for this order' });
    }

    // Generate unique bill number ATOMICALLY
    const billNumber = await getNextBillNumber();

    // Create bill items from order items
    const billItems = order.items.map(item => ({
      menuItem: item.menuItem,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.price * item.quantity
    }));

    // Calculate bill
    const taxRate = 10;
    const taxAmount = Math.round(order.subtotal * taxRate / 100);
    const total = order.subtotal + taxAmount;

    const bill = await Bill.create({
      billNumber,
      order: orderId,
      items: billItems,
      subtotal: order.subtotal,
      taxRate,
      taxAmount,
      total,
      paymentMethod: paymentMethod || order.paymentMethod,
      paymentStatus: 'Paid',
      generatedBy: req.user._id
    });

    // Update order payment status
    order.paymentStatus = 'Paid';
    order.paymentMethod = paymentMethod || order.paymentMethod;
    order.status = 'Completed';
    await order.save();

    const populatedBill = await Bill.findById(bill._id)
      .populate('generatedBy', 'name')
      .populate('order');

    res.status(201).json(populatedBill);
  } catch (error) {
    console.error('Generate bill error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get bill by order ID
// @route   GET /api/bills/order/:orderId
// @access  Private
const getBillByOrderId = async (req, res) => {
  try {
    const bill = await Bill.findOne({ order: req.params.orderId })
      .populate('generatedBy', 'name')
      .populate('order');
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    
    res.json(bill);
  } catch (error) {
    console.error('Get bill by order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBills,
  getBillById,
  generateBill,
  getBillByOrderId
};
