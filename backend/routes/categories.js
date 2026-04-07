const express = require('express');
const auth = require('../middleware/auth');
const Category = require('../models/Category');

const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create category (admin only for now)
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, color } = req.body;

    const newCategory = new Category({
      name,
      description,
      color: color || '#667eea'
    });

    const category = await newCategory.save();
    res.json(category);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
