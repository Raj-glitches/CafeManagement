const Payment = require('../models/Payment');
const Order = require('../models/Order');
const Bill = require('../models/Bill');
const Counter = require('../models/Counter');

const {
  createPaymentIntent,
  retrievePaymentIntent
} = require('../services/stripeService');

const getNextBillNumber = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: "billNumber" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `BILL-${counter.seq.toString().padStart(6, "0")}`;
};

/*
|--------------------------------------------------------------------------
| CREATE PAYMENT INTENT
|--------------------------------------------------------------------------
*/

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

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        message: "Order already paid"
      });
    }

    // Calculate amount on backend
    const amount = Math.round(order.total * 100);

    const paymentIntent = await createPaymentIntent({
      amount,
      currency: "inr",
      orderId
    });

    await Payment.findOneAndUpdate(
      { orderId },
      {
        orderId,
        userId: req.user._id,
        stripePaymentIntentId: paymentIntent.id,
        amount,
        currency: "INR",
        paymentMethod: "Stripe",
        paymentStatus: "Pending"
      },
      {
        upsert: true,
        new: true
      }
    );

    return res.json({
      clientSecret: paymentIntent.client_secret,
      amount: order.total
    });

  } catch (err) {

    console.error(err);

    return res.status(500).json({
      message: err.message
    });

  }
};

/*
|--------------------------------------------------------------------------
| CONFIRM STRIPE PAYMENT
|--------------------------------------------------------------------------
*/

const confirmStripePayment = async (req, res) => {

  try {

    const {
      orderId,
      paymentIntentId
    } = req.body;

    if (!orderId || !paymentIntentId) {

      return res.status(400).json({
        message: "Missing payment details"
      });

    }

    const order = await Order.findById(orderId);

    if (!order) {

      return res.status(404).json({
        message: "Order not found"
      });

    }

    const paymentIntent =
      await retrievePaymentIntent(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {

      await Payment.findOneAndUpdate(
        { orderId },
        {
          paymentStatus: "Failed"
        }
      );

      return res.status(400).json({
        message: "Payment failed"
      });

    }

    const alreadyPaid = await Bill.findOne({
      order: orderId
    });

    if (alreadyPaid) {

      return res.json({
        success: true,
        message: "Already Paid",
        billId: alreadyPaid._id
      });

    }

    const receipt =
      paymentIntent.charges?.data?.[0]?.receipt_url || "";

    await Payment.findOneAndUpdate(
      { orderId },
      {
        paymentStatus: "Paid",
        transactionId: paymentIntent.id,
        stripePaymentIntentId: paymentIntent.id,
        receiptUrl: receipt
      }
    );

    order.paymentStatus = "Paid";
    order.paymentMethod = "Stripe";
    order.transactionId = paymentIntent.id;
    order.paymentIntentId = paymentIntent.id;
    order.status = "Completed";
    order.paidAt = new Date();

    await order.save();

    const billNumber = await getNextBillNumber();

    const bill = await Bill.create({

      billNumber,

      order: order._id,

      items: order.items.map(item => ({

        menuItem: item.menuItem,

        name: item.name,

        quantity: item.quantity,

        price: item.price,

        total: item.price * item.quantity

      })),

      subtotal: order.subtotal,

      taxRate: 10,

      taxAmount: Math.round(order.subtotal * 0.10),

      total: order.total,

      paymentMethod: "Stripe",

      paymentStatus: "Paid",

      transactionId: paymentIntent.id,

      receiptUrl: receipt,

      paidAt: new Date(),

      generatedBy: order.createdBy

    });

    return res.json({

      success: true,

      billId: bill._id,

      paymentIntentId: paymentIntent.id

    });

  } catch (err) {

    console.error(err);

    return res.status(500).json({

      message: err.message

    });

  }

};

module.exports = {

  createPaymentIntent: createPaymentIntentHandler,

  confirmStripePayment

};