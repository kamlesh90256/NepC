const express = require('express');
const router = express.Router();
const returnsModel = require('../models/returns');
const jwt = require('../utils/jwt');
const { requireRole } = require('../middleware/roles');

// User initiates return
router.post('/', jwt.middleware, async (req, res) => {
  try {
    const { order_id, reason } = req.body;
    if (!order_id || !reason) return res.status(400).json({ error: 'order_id and reason required' });
    const ret = await returnsModel.initiateReturn(order_id, req.user.id, reason);
    res.status(201).json(ret);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// User views returns
router.get('/', jwt.middleware, async (req, res) => {
  try {
    const list = await returnsModel.listReturnsForUser(req.user.id);
    res.json({ returns: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Get return details
router.get('/:id', jwt.middleware, async (req, res) => {
  try {
    const ret = await returnsModel.getReturnById(req.params.id);
    if (!ret) return res.status(404).json({ error: 'not found' });
    // only user or admin can view
    if (ret.user_id !== req.user.id && req.user.role !== 'Admin') return res.status(403).json({ error: 'forbidden' });
    res.json(ret);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Admin approves/rejects return
router.post('/:id/approve', jwt.middleware, requireRole('Admin'), async (req, res) => {
  try {
    await returnsModel.approveReturn(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

router.post('/:id/reject', jwt.middleware, requireRole('Admin'), async (req, res) => {
  try {
    await returnsModel.rejectReturn(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
