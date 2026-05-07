const express = require('express');
const router = express.Router();
const sellers = require('../models/sellers');
const users = require('../models/users');
const products = require('../models/products');
const db = require('../db');
const jwt = require('../utils/jwt');
const { requireRole } = require('../middleware/roles');

// Apply auth to all seller routes
router.use(jwt.middleware);

// Seller onboarding (register as seller)
router.post('/onboard', async (req, res) => {
  try {
    const { shop_name } = req.body;
    if (!shop_name) return res.status(400).json({ error: 'shop_name required' });
    const existing = await sellers.findByUserId(req.user.id);
    if (existing) return res.status(409).json({ error: 'already a seller' });
    const seller = await sellers.createSeller(req.user.id, shop_name);
    // upgrade user role to Seller
    await users.setRole(req.user.id, 'Seller');
    res.status(201).json(seller);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Get seller profile + stats
router.get('/profile', requireRole('Seller'), async (req, res) => {
  try {
    const seller = await sellers.findByUserId(req.user.id);
    if (!seller) return res.status(404).json({ error: 'not a seller' });
    const stats = await sellers.getSellerStats(seller.id);
    res.json({ seller, stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// List seller's products
router.get('/products', requireRole('Seller'), async (req, res) => {
  try {
    const seller = await sellers.findByUserId(req.user.id);
    if (!seller) return res.status(404).json({ error: 'not a seller' });
    const prods = await db.query('SELECT * FROM products WHERE seller_id=$1 ORDER BY created_at DESC', [seller.id]);
    res.json({ products: prods.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Upload product (seller posts it)
router.post('/products', requireRole('Seller'), async (req, res) => {
  try {
    const seller = await sellers.findByUserId(req.user.id);
    if (!seller) return res.status(404).json({ error: 'not a seller' });
    const prod = await products.createProduct({
      seller_id: seller.id,
      ...req.body,
    });
    res.status(201).json(prod);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
