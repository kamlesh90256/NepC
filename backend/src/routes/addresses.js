const express = require('express');
const router = express.Router();
const addresses = require('../models/addresses');
const localization = require('../utils/localization');
const jwt = require('../utils/jwt');

// Get Nepal regions and districts
router.get('/regions', (req, res) => {
  res.json({
    regions: localization.NEPAL_REGIONS,
    districts: localization.NEPAL_DISTRICTS,
  });
});

// List user's addresses
router.get('/', jwt.middleware, async (req, res) => {
  try {
    const list = await addresses.getAddressesForUser(req.user.id);
    res.json({ addresses: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Create new address
router.post('/', jwt.middleware, async (req, res) => {
  try {
    const addr = await addresses.createAddress(req.user.id, req.body);
    res.status(201).json(addr);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'invalid address' });
  }
});

// Update address
router.put('/:id', jwt.middleware, async (req, res) => {
  try {
    await addresses.updateAddress(req.params.id, req.body);
    const addr = await addresses.getAddressById(req.params.id);
    res.json(addr);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'invalid address' });
  }
});

// Delete address
router.delete('/:id', jwt.middleware, async (req, res) => {
  try {
    const db = require('../db');
    await db.query('DELETE FROM addresses WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
