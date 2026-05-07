const express = require('express');
const router = express.Router();
const users = require('../models/users');
const jwt = require('../utils/jwt');
const { validateEmail, validatePhone, validatePassword, sanitizeInput } = require('../utils/validation');

router.post('/register', async (req, res) => {
  try {
    let { email, phone, password, full_name } = req.body;
    email = email ? sanitizeInput(email) : null;
    phone = phone ? sanitizeInput(phone) : null;
    full_name = full_name ? sanitizeInput(full_name) : null;

    if (!email && !phone) return res.status(400).json({ error: 'email or phone required' });
    if (email && !validateEmail(email)) return res.status(400).json({ error: 'invalid email' });
    if (phone && !validatePhone(phone)) return res.status(400).json({ error: 'invalid phone' });
    if (password && !validatePassword(password)) return res.status(400).json({ error: 'password must be 8+ chars, with uppercase, lowercase, and digit' });

    const existing = email ? await users.findByEmail(email) : await users.findByPhone(phone);
    if (existing) return res.status(409).json({ error: 'User already exists' });
    const user = await users.createUser({ email, phone, password, full_name });
    const token = jwt.sign({ id: user.id, email: user.email, phone: user.phone, role: 'Customer' });
    res.status(201).json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const user = email ? await users.findByEmail(email) : await users.findByPhone(phone);
    if (!user) return res.status(400).json({ error: 'invalid credentials' });
    const ok = await users.verifyPassword(user, password);
    if (!ok) return res.status(400).json({ error: 'invalid credentials' });
    const db = require('../db');
    const roleRes = await db.query('SELECT r.name as role FROM users u LEFT JOIN roles r ON u.role_id = r.id WHERE u.id=$1', [user.id]);
    const role = roleRes.rows[0]?.role || 'Customer';
    const token = jwt.sign({ id: user.id, email: user.email, phone: user.phone, role });
    res.json({ token, user: { id: user.id, email: user.email, phone: user.phone, full_name: user.full_name, role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// OTP endpoints (stubs)
router.post('/otp/request', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'phone required' });
  // In production: integrate SMS gateway (eSewa/Khalti/IME) or Nepal SMS provider
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  console.log('OTP for', phone, code);
  // store code in Redis or DB with expiry (not implemented)
  res.json({ message: 'OTP sent (stub)', phone });
});

router.post('/otp/verify', async (req, res) => {
  const { phone, code } = req.body;
  // verify against Redis/DB (stub)
  if (!phone || !code) return res.status(400).json({ error: 'phone and code required' });
  // TODO: verify code
  res.json({ message: 'OTP verified (stub)' });
});

module.exports = router;
