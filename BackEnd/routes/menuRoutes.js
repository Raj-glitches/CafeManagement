const express = require('express');
const router = express.Router();
const { 
  getMenuItems, 
  getMenuItemById, 
  createMenuItem, 
  updateMenuItem, 
  deleteMenuItem,
  getCategories 
} = require('../controllers/menuController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/categories', getCategories);
router.get('/', getMenuItems);
router.get('/:id', getMenuItemById);

// Protected routes
router.post('/', protect, createMenuItem);
router.put('/:id', protect, updateMenuItem);
router.delete('/:id', protect, deleteMenuItem);

module.exports = router;
