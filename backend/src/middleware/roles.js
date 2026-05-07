// Role-based access control middleware
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'authentication required' });
    const userRole = req.user.role || 'Customer';
    if (!roles.includes(userRole)) {
      return res.status(403).json({ error: 'insufficient privileges' });
    }
    next();
  };
}

module.exports = { requireRole };
