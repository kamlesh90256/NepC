require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb' }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests from this IP, please try again later.',
});

// Apply rate limiting to auth routes (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again later.',
});

app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const productRoutes = require('./routes/products');
app.use('/api/products', productRoutes);

const cartRoutes = require('./routes/cart');
app.use('/api/cart', cartRoutes);

const ordersRoutes = require('./routes/orders');
app.use('/api/orders', ordersRoutes);

const paymentsRoutes = require('./routes/payments');
app.use('/api/payments', paymentsRoutes);

const sellersRoutes = require('./routes/sellers');
app.use('/api/sellers', sellersRoutes);

const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

const trackingRoutes = require('./routes/tracking');
app.use('/api/tracking', trackingRoutes);

const returnsRoutes = require('./routes/returns');
app.use('/api/returns', returnsRoutes);

const aiRoutes = require('./routes/ai');
app.use('/api/ai', aiRoutes);

const searchRoutes = require('./routes/search');
app.use('/api/search', searchRoutes);

const addressesRoutes = require('./routes/addresses');
app.use('/api/addresses', addressesRoutes);

const notificationsRoutes = require('./routes/notifications');
app.use('/api/notifications', notificationsRoutes);

app.listen(process.env.PORT || 4000, () => {
  console.log('Backend listening on', process.env.PORT || 4000);
});
