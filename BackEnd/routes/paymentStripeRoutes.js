const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createPaymentIntent, confirmStripePayment } = require('../controllers/paymentStripeController');

router.post('/create-payment-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmStripePayment);

module.exports = router;

