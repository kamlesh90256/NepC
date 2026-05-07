const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET || 'change_me';

function sign(payload) {
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

function verify(token) {
  return jwt.verify(token, secret);
}

function middleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.split(' ')[1];
  try {
    req.user = verify(token);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { sign, verify, middleware };
