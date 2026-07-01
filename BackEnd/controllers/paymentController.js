const Payment = require('../models/Payment');
const Order = require('../models/Order');
const Bill = require('../models/Bill');
const Counter = require('../models/Counter');

const { createPaymentIntent, retrievePaymentIntent } = require('../services/stripeService');

const getNextBillNumber = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'billNumber' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `BILL-${counter.seq.toString().padStart(6, '0')}`;
};

const createPaymentIntentHandler = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        message: "Order ID is required"
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const amount = Math.round(order.total * 100); // Stripe expects paise for INR
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (String(order.createdBy) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }

    // Prevent duplicate payments.
    const existingBill = await Bill.findOne({ order: orderId });
    if (existingBill && existingBill.paymentStatus === 'Paid') {
      return res.status(400).json({ message: 'Order already paid' });
    }

    const existingPayment = await Payment.findOne({ orderId });
    if (existingPayment && existingPayment.paymentStatus === 'Paid') {
      return res.status(400).json({ message: 'Payment already completed for this order' });
    }

    // Stripe expects amount in minor units.
    const minorAmount = Math.round(Number(amount));

    const paymentIntent = await createPaymentIntent({
      amount,
      currency: "inr",
      orderId
    });

    // Store a pending Payment record for idempotency.
    await Payment.updateOne(
      { orderId },
      {
        $set: {
          orderId,
          userId: req.user._id,
          stripePaymentIntentId: paymentIntent.id,
          amount: minorAmount,
          currency: currency || 'INR',
          paymentMethod: 'Stripe',
          paymentStatus: 'Pending'
        }
      },
      { upsert: true }
    );

    return res.json({ clientSecret: paymentIntent.client_secret });
  } catch (e) {
    return res.status(500).json({ message: e.message || 'Failed to create payment intent' });
  }
};

const confirmPaymentHandler = async (req, res) => {
  try {
    const { orderId, paymentIntentId } = req.body;

    if (!orderId || !paymentIntentId) {
      return res.status(400).json({ message: 'orderId and paymentIntentId are required' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const payment = await Payment.findOne({ orderId });

    const paymentIntent = await retrievePaymentIntent(paymentIntentId);
    const status = paymentIntent.status; // requires_payment_method, processing, succeeded, canceled

    if (status !== 'succeeded') {
      // Mark failed but do not generate bill.
      await Payment.updateOne(
        { orderId },
        { $set: { paymentStatus: 'Failed', transactionId: paymentIntentId, receiptUrl: paymentIntent?.charges?.data?.[0]?.receipt_url } },
        { upsert: true }
      );

      return res.status(400).json({ message: 'Payment failed or not completed' });
    }

    // Prevent duplicate confirmations.
    const existingPaidPayment = await Payment.findOne({ orderId, paymentStatus: 'Paid' });
    if (existingPaidPayment) {
      return res.json({ success: true, orderId, message: 'Already confirmed' });
    }

    const receiptUrl = paymentIntent?.charges?.data?.[0]?.receipt_url;

    await Payment.updateOne(
      { orderId },
      {
        $set: {
          stripePaymentIntentId: paymentIntent.id,
          transactionId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          paymentMethod: 'Stripe',
          paymentStatus: 'Paid',
          receiptUrl
        }
      },
      { upsert: true }
    );

    // Update order
    order.paymentStatus = 'Paid';
    order.paymentMethod = 'Stripe';
    order.transactionId = paymentIntent.id;
    order.paymentIntentId = paymentIntent.id;
    order.paidAt = new Date();
    order.status = 'Completed';
    await order.save();

    // Generate bill ONLY after Stripe success.
    const existingBill = await Bill.findOne({ order: orderId });
    if (!existingBill) {
      const billNumber = await getNextBillNumber();

      const billItems = order.items.map(item => ({
        menuItem: item.menuItem,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity
      }));

      const taxRate = 10;
      const taxAmount = Math.round(order.subtotal * taxRate / 100);
      const total = order.subtotal + taxAmount;

      await Bill.create({
        billNumber,
        order: orderId,
        items: billItems,
        subtotal: order.subtotal,
        taxRate,
        taxAmount,
        total,
        paymentMethod: 'Stripe',
        paymentStatus: 'Paid',
        transactionId: paymentIntent.id,
        receiptUrl: receiptUrl,
        paidAt: new Date(),
        generatedBy: order.createdBy
      });
    }

    return res.json({ success: true, orderId });
  } catch (e) {
    return res.status(500).json({ message: e.message || 'Payment confirm failed' });
  }
};

module.exports = {
  createPaymentIntent: createPaymentIntentHandler,
  confirmPayment: confirmPaymentHandler
};

