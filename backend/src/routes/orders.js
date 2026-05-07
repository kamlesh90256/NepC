const express = require('express');
const router = express.Router();
const ordersModel = require('../models/orders');
const jwt = require('../utils/jwt');

router.get('/', jwt.middleware, async (req, res) => {
  try {
    const list = await ordersModel.listOrdersForUser(req.user.id);
    res.json({ orders: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
