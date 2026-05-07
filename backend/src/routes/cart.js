const express = require('express');
const router = express.Router();
const cartModel = require('../models/cart');
const jwt = require('../utils/jwt');
const ordersModel = require('../models/orders');

router.get('/', jwt.middleware, async (req, res) => {
  try {
    const data = await cartModel.getCartByUser(req.user.id);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

router.post('/add', jwt.middleware, async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const item = await cartModel.addItemToCart(req.user.id, product_id, quantity || 1);
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

router.delete('/item/:id', jwt.middleware, async (req, res) => {
  try {
    await cartModel.removeCartItem(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Checkout: create order from cart
router.post('/checkout', jwt.middleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await cartModel.getCartByUser(userId);
    if (!cart.items.length) return res.status(400).json({ error: 'cart empty' });
    const order = await ordersModel.createOrderFromCart(userId, cart.items, req.body.payment_method || 'COD');
    await cartModel.clearCart(userId);
    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
