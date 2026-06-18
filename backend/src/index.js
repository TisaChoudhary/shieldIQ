const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const authMiddleware = require('./middleware/authMiddleware');

const authController = require('./controllers/authController');
const orderController = require('./controllers/orderController');
const returnController = require('./controllers/returnController');
const alertController = require('./controllers/alertController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Authentication Routes
app.post('/api/auth/signup', authController.signup);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/profile', authMiddleware, authController.getProfile);
app.put('/api/auth/profile', authMiddleware, authController.updateProfile);

// Orders Routes
app.get('/api/orders', authMiddleware, orderController.getOrders);
app.post('/api/orders', authMiddleware, orderController.createOrder);
app.put('/api/orders/:id', authMiddleware, orderController.updateOrder);
app.delete('/api/orders/:id', authMiddleware, orderController.deleteOrder);

// Returns Routes
app.get('/api/returns', authMiddleware, returnController.getReturns);
app.post('/api/returns', authMiddleware, returnController.createReturn);
app.put('/api/returns/:id', authMiddleware, returnController.updateReturn);
app.delete('/api/returns/:id', authMiddleware, returnController.deleteReturn);

// Alerts Routes
app.get('/api/alerts', authMiddleware, alertController.getAlerts);
app.put('/api/alerts/:id', authMiddleware, alertController.updateAlertStatus);
app.get('/api/alerts/stats', authMiddleware, alertController.getDashboardStats);

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Express Error Handler caught:', err);
  res.status(500).json({ message: 'Internal Server Error' });
});

// Database seeding logic
const seedDatabaseIfEmpty = async () => {
  try {
    // Check if users table is empty
    const checkUsers = await db.query('SELECT COUNT(*) FROM users', []);
    const userCount = parseInt(checkUsers.rows[0]?.count || 0);

    if (userCount === 0) {
      console.log('🔄 Database is empty. Seeding initial demo data...');
      
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const demoPassword = await bcrypt.hash('password123', salt);

      // 1. Create a demo user
      const userRes = await db.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
        ['John Seller', 'seller@shieldiq.com', demoPassword]
      );
      const userId = userRes.rows[0].id;
      console.log(`✅ Demo User created: seller@shieldiq.com (id: ${userId})`);

      // 2. Create sample orders
      const orders = [
        { order_id: 'ORD-9801', product_name: 'Apple iPhone 15 Pro', customer_id: 'CUST-302', original_weight: 0.45, order_date: '2026-06-01' },
        { order_id: 'ORD-7742', product_name: 'Sony WH-1000XM5 Headphones', customer_id: 'CUST-881', original_weight: 1.25, order_date: '2026-06-02' },
        { order_id: 'ORD-1044', product_name: 'Patagonia Torrentshell Jacket', customer_id: 'CUST-149', original_weight: 0.90, order_date: '2026-06-05' },
        { order_id: 'ORD-5509', product_name: 'Logitech MX Master 3S Mouse', customer_id: 'CUST-410', original_weight: 0.70, order_date: '2026-06-08' },
        { order_id: 'ORD-2287', product_name: 'Nike Air Max 270 Sneakers', customer_id: 'CUST-292', original_weight: 2.10, order_date: '2026-06-10' },
        { order_id: 'ORD-6611', product_name: 'Yeti Rambler 20oz Tumbler', customer_id: 'CUST-521', original_weight: 0.95, order_date: '2026-06-11' },
        { order_id: 'ORD-8921', product_name: 'Samsung 27-inch Curved Monitor', customer_id: 'CUST-614', original_weight: 12.40, order_date: '2026-06-12' },
        { order_id: 'ORD-3004', product_name: 'DJI Mini 4 Pro Drone Fly More', customer_id: 'CUST-780', original_weight: 1.80, order_date: '2026-06-14' }
      ];

      for (let o of orders) {
        await db.query(
          'INSERT INTO orders (user_id, order_id, product_name, customer_id, original_weight, order_date) VALUES ($1, $2, $3, $4, $5, $6)',
          [userId, o.order_id, o.product_name, o.customer_id, o.original_weight, o.order_date]
        );
      }
      console.log(`✅ ${orders.length} Sample Orders created.`);

      // 3. Create sample returns and associated alerts (which triggers automatic fraud calculations)
      const returns = [
        { return_id: 'RET-019', order_id: 'ORD-9801', returned_weight: 0.15, return_date: '2026-06-08' }, // High mismatch (phone swapped/missing)
        { return_id: 'RET-552', order_id: 'ORD-7742', returned_weight: 1.23, return_date: '2026-06-10' }, // Low mismatch (legitimate return)
        { return_id: 'RET-881', order_id: 'ORD-1044', returned_weight: 0.81, return_date: '2026-06-11' }, // Medium mismatch (10%)
        { return_id: 'RET-204', order_id: 'ORD-5509', returned_weight: 0.69, return_date: '2026-06-12' }, // Low mismatch
        { return_id: 'RET-109', order_id: 'ORD-2287', returned_weight: 1.25, return_date: '2026-06-14' }, // High mismatch (40% lighter - empty shoes box)
        { return_id: 'RET-300', order_id: 'ORD-8921', returned_weight: 15.50, return_date: '2026-06-16' }  // High mismatch (25% heavier - brick substituted)
      ];

      const { analyzeWeights } = require('./utils/fraudEngine');

      for (let r of returns) {
        // Insert return
        await db.query(
          'INSERT INTO returns (user_id, return_id, order_id, returned_weight, return_date) VALUES ($1, $2, $3, $4, $5)',
          [userId, r.return_id, r.order_id, r.returned_weight, r.return_date]
        );

        // Fetch original order weight
        const oResult = await db.query('SELECT original_weight FROM orders WHERE order_id = $1', [r.order_id]);
        const origWeight = oResult.rows[0].original_weight;

        // Perform fraud analysis
        const { fraudScore, riskLevel, reason } = analyzeWeights(origWeight, r.returned_weight);

        // Insert fraud alert
        await db.query(
          'INSERT INTO fraud_alerts (user_id, order_id, fraud_score, risk_level, reason, status) VALUES ($1, $2, $3, $4, $5, $6)',
          [userId, r.order_id, fraudScore, riskLevel, reason, 'Pending Review']
        );
      }
      console.log(`✅ ${returns.length} Sample Returns and Fraud Alerts created & analyzed.`);
      console.log('🎉 Database seeding complete!');
    } else {
      console.log('ℹ️ Database already contains data. Skipping seeding.');
    }
  } catch (err) {
    console.error('❌ Error seeding database:', err.message);
  }
};

// Initialize server
const startServer = async () => {
  // Check DB Connection
  await db.checkConnection();
  
  // Seed Database
  await seedDatabaseIfEmpty();

  app.listen(PORT, () => {
    console.log(`🚀 ShieldIQ API Server running on port ${PORT} (${process.env.NODE_ENV} mode)`);
  });
};

startServer();
