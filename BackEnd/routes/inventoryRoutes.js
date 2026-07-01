const express = require('express');
const router = express.Router();
const { 
  getInventoryItems, 
  getInventoryItemById, 
  createInventoryItem, 
  updateInventoryItem, 
  deleteInventoryItem,
  getLowStockItems,
  restockItem
} = require('../controllers/inventoryController');
const { protect, adminOnly } = require('../middleware/auth');

// All routes protected
router.get('/alerts/low-stock', protect, getLowStockItems);
router.get('/', protect, getInventoryItems);
router.get('/:id', protect, getInventoryItemById);

// Admin only routes for create, update, delete
router.post('/', protect, adminOnly, createInventoryItem);
router.put('/:id', protect, adminOnly, updateInventoryItem);
router.delete('/:id', protect, adminOnly, deleteInventoryItem);

// Staff can restock
router.put('/:id/restock', protect, restockItem);

module.exports = router;
