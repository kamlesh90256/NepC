const express = require('express');
const router = express.Router();
const products = require('../models/products');
const jwt = require('../utils/jwt');

// List products with filters
router.get('/', async (req, res) => {
  try {
    const items = await products.listProducts({
      q: req.query.q,
      category_id: req.query.category_id,
      min_price: req.query.min_price,
      max_price: req.query.max_price,
      limit: req.query.limit ? parseInt(req.query.limit, 10) : 20,
      offset: req.query.offset ? parseInt(req.query.offset, 10) : 0,
      sort: req.query.sort,
    });
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const p = await products.getProductById(req.params.id);
    if (!p) return res.status(404).json({ error: 'not found' });
    res.json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Seller creates product (requires auth)
router.post('/', jwt.middleware, async (req, res) => {
  try {
    const payload = req.body;
    // require seller_id in payload or infer from req.user in a real app
    const p = await products.createProduct(payload);
    res.status(201).json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
