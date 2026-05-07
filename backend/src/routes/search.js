const express = require('express');
const router = express.Router();
const search = require('../models/search');

// Advanced search
router.get('/products', async (req, res) => {
  try {
    if (!req.query.q) return res.status(400).json({ error: 'q parameter required' });
    const results = await search.searchProducts(req.query.q, {
      limit: req.query.limit ? parseInt(req.query.limit, 10) : 20,
      offset: req.query.offset ? parseInt(req.query.offset, 10) : 0,
      category_id: req.query.category_id,
      min_price: req.query.min_price,
      max_price: req.query.max_price,
    });
    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Related products
router.get('/related/:product_id', async (req, res) => {
  try {
    const results = await search.getRelatedProducts(req.params.product_id, req.query.limit ? parseInt(req.query.limit, 10) : 5);
    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
