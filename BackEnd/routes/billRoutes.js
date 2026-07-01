const express = require('express');
const router = express.Router();
const { 
  getBills, 
  getBillById, 
  generateBill, 
  getBillByOrderId 
} = require('../controllers/billController');
const { protect } = require('../middleware/auth');

// All routes protected
router.get('/', protect, getBills);
router.get('/order/:orderId', protect, getBillByOrderId);
router.get('/:id', protect, getBillById);
router.post('/', protect, generateBill);

module.exports = router;
