const express = require('express');
const router = express.Router();
const payments = require('../payments');
const ordersModel = require('../models/orders');
const jwt = require('../utils/jwt');

// Initiate payment for an order
router.post('/initiate', jwt.middleware, async (req, res) => {
  try {
    const { order_id, provider } = req.body;
    if (!order_id || !provider) return res.status(400).json({ error: 'order_id and provider required' });
    // fetch order to get amount
    // In a real app we'd validate ownership
    const orderRows = await ordersModel.getOrderById(order_id);
    if (!orderRows) return res.status(404).json({ error: 'order not found' });
    const adapter = payments.getAdapter(provider);
    if (!adapter) return res.status(400).json({ error: 'unknown provider' });
    const result = await adapter.createPayment({ orderId: order_id, amount: orderRows.total, return_url: req.body.return_url });
    // store provider_txn_id on order
    await ordersModel.setPaymentProviderTxn(order_id, result.provider_txn_id, provider);
    res.json({ payment: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Webhook callback from provider (public)
router.post('/webhook/:provider', async (req, res) => {
  try {
    const provider = req.params.provider;
    const adapter = payments.getAdapter(provider);
    if (!adapter) return res.status(400).json({ error: 'unknown provider' });
    // Provider will send transaction id; here we mock
    const { provider_txn_id, order_id } = req.body;
    const verify = await adapter.verifyPayment({ provider_txn_id });
    if (verify && verify.success) {
      // update order payment status
      await ordersModel.setPaymentStatus(order_id, 'paid');
      return res.json({ success: true });
    }
    res.status(400).json({ success: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Check status
router.get('/status/:order_id', jwt.middleware, async (req, res) => {
  try {
    const o = await ordersModel.getOrderById(req.params.order_id);
    if (!o) return res.status(404).json({ error: 'not found' });
    res.json({ payment_status: o.payment_status, payment_provider_txn: o.payment_provider_txn });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
