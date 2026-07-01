const Inventory = require('../models/Inventory');

// @desc    Get all inventory items
// @route   GET /api/inventory
// @access  Private
const getInventoryItems = async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    let query = {};
    
    if (category && category !== 'All') {
      query.category = category;
    }
    
    const items = await Inventory.find(query).sort({ category: 1, name: 1 });
    
    let result = items;
    if (lowStock === 'true') {
      result = items.filter(item => item.quantity <= item.lowStockThreshold);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single inventory item
// @route   GET /api/inventory/:id
// @access  Private
const getInventoryItemById = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    
    res.json(item);
  } catch (error) {
    console.error('Get inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new inventory item
// @route   POST /api/inventory
// @access  Private (Admin only)
const createInventoryItem = async (req, res) => {
  try {
    const { name, category, quantity, unit, lowStockThreshold, price } = req.body;

    // Validate input
    if (!name || !category || quantity === undefined || !unit) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const item = await Inventory.create({
      name,
      category,
      quantity,
      unit,
      lowStockThreshold: lowStockThreshold || 10,
      price: price || 0
    });

    res.status(201).json(item);
  } catch (error) {
    console.error('Create inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private (Admin only)
const updateInventoryItem = async (req, res) => {
  try {
    const { name, category, quantity, unit, lowStockThreshold, price } = req.body;

    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    item.name = name || item.name;
    item.category = category || item.category;
    item.quantity = quantity !== undefined ? quantity : item.quantity;
    item.unit = unit || item.unit;
    item.lowStockThreshold = lowStockThreshold || item.lowStockThreshold;
    item.price = price !== undefined ? price : item.price;

    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    console.error('Update inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private (Admin only)
const deleteInventoryItem = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    await item.deleteOne();
    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get low stock items
// @route   GET /api/inventory/alerts/low-stock
// @access  Private
const getLowStockItems = async (req, res) => {
  try {
    const items = await Inventory.find().sort({ quantity: 1 });
    const lowStockItems = items.filter(item => item.quantity <= item.lowStockThreshold);
    res.json(lowStockItems);
  } catch (error) {
    console.error('Get low stock items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Restock inventory item
// @route   PUT /api/inventory/:id/restock
// @access  Private
const restockItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Please provide a valid quantity' });
    }

    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    item.quantity += quantity;
    item.lastRestocked = new Date();

    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    console.error('Restock item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getInventoryItems,
  getInventoryItemById,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getLowStockItems,
  restockItem
};
