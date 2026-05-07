const express = require('express');
const router = express.Router();
const delivery = require('../models/delivery');
const jwt = require('../utils/jwt');
const { requireRole } = require('../middleware/roles');

// Get tracking for order (public, or auth user)
router.get('/:order_id', async (req, res) => {
  try {
    const track = await delivery.getDeliveryByOrderId(req.params.order_id);
    if (!track) return res.status(404).json({ error: 'tracking not found' });
    res.json(track);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Admin/Partner: assign delivery partner
router.post('/:order_id/assign', jwt.middleware, requireRole('Admin'), async (req, res) => {
  try {
    const { delivery_partner, tracking_number } = req.body;
    if (!delivery_partner || !tracking_number) return res.status(400).json({ error: 'partner and tracking required' });
    const track = await delivery.createDelivery(req.params.order_id, delivery_partner, tracking_number);
    await delivery.updateOrderStatus(req.params.order_id, 'confirmed');
    res.status(201).json(track);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Update tracking status
router.patch('/:order_id/status', jwt.middleware, requireRole('Admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'status required' });
    const track = await delivery.getDeliveryByOrderId(req.params.order_id);
    if (!track) return res.status(404).json({ error: 'tracking not found' });
    await delivery.updateDeliveryStatus(track.id, status);
    await delivery.updateOrderStatus(req.params.order_id, status === 'delivered' ? 'delivered' : 'in_transit');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
