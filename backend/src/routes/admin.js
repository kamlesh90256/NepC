const express = require('express');
const router = express.Router();
const users = require('../models/users');
const sellers = require('../models/sellers');
const db = require('../db');
const jwt = require('../utils/jwt');
const { requireRole } = require('../middleware/roles');

// Apply auth + admin role check to all admin routes
router.use(jwt.middleware);
router.use(requireRole('Admin'));

// List all users
router.get('/users', async (req, res) => {
  try {
    const list = await users.listUsers(parseInt(req.query.limit || 100, 10));
    res.json({ users: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Set user role (e.g., promote to Seller or Admin)
router.post('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!role) return res.status(400).json({ error: 'role required' });
    await users.setRole(req.params.id, role);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// List sellers + verification status
router.get('/sellers', async (req, res) => {
  try {
    const list = await sellers.listSellers();
    res.json({ sellers: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Approve/verify seller
router.post('/sellers/:id/verify', async (req, res) => {
  try {
    const { verified } = req.body;
    await sellers.setVerified(req.params.id, verified !== false);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await db.query('SELECT COUNT(*) as count FROM users');
    const totalSellers = await db.query('SELECT COUNT(*) as count FROM sellers');
    const totalOrders = await db.query('SELECT COUNT(*) as count FROM orders');
    const totalRevenue = await db.query('SELECT SUM(total) as sum FROM orders WHERE payment_status=$1', ['paid']);
    res.json({
      stats: {
        users: parseInt(totalUsers.rows[0].count, 10),
        sellers: parseInt(totalSellers.rows[0].count, 10),
        orders: parseInt(totalOrders.rows[0].count, 10),
        revenue: totalRevenue.rows[0].sum || 0,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
