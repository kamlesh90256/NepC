const express = require('express');
const router = express.Router();
const recommendations = require('../models/recommendations');
const chatbot = require('../models/chatbot');
const jwt = require('../utils/jwt');

// Get personalized recommendations for user
router.get('/recommendations', jwt.middleware, async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
    const prods = await recommendations.getRecommendedProducts(req.user.id, limit);
    res.json({ recommendations: prods });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Get trending products (public)
router.get('/trending', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
    const prods = await recommendations.getTrendingProducts(limit);
    res.json({ trending: prods });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

// Chat endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message, language } = req.body;
    if (!message) return res.status(400).json({ error: 'message required' });
    const reply = await chatbot.callOpenAI([{ role: 'user', content: message }], language || 'en');
    res.json(reply);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;
