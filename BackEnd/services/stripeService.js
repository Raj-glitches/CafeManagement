const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const createPaymentIntent = async ({ amount, currency, orderId }) => {
  return await stripe.paymentIntents.create({
    amount,
    currency,
    // Make it idempotent by linking to orderId.
    metadata: {
      orderId
    }
  });
};

const retrievePaymentIntent = async (paymentIntentId) => {
  return await stripe.paymentIntents.retrieve(paymentIntentId);
};

module.exports = {
  createPaymentIntent,
  retrievePaymentIntent
};

