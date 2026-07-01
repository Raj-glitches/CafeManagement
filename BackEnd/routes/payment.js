const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
  createPaymentIntent,
  confirmPayment
} = require('../controllers/paymentController');

router.post('/create-payment-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);

module.exports = router;

