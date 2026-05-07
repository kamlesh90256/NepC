const express = require('express');
const router = express.Router();
const notifications = require('../models/notifications');
const jwt = require('../utils/jwt');

// Get or create referral code
router.get('/referral', jwt.middleware, async (req, res) => {
  try {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    // In production: store in DB
    res.json({ referral_code: code, reward: 'Rs. 500 credit on first purchase' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Apply referral code
router.post('/referral/apply', jwt.middleware, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'referral code required' });
    // In production: validate and apply credit
    res.json({ success: true, message: 'Referral applied' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'invalid referral code' });
  }
});

// Send test notification
router.post('/send', jwt.middleware, async (req, res) => {
  try {
    const { type, email, phone, message, language } = req.body;
    if (type === 'sms') {
      await notifications.sendSMS(phone, message);
    } else if (type === 'email') {
      await notifications.sendEmail(email, 'Notification', message);
    }
    res.json({ success: true, type });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
