import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import billingRoutes from './routes/billing.js';
import pool from './config/db.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

// Ensure default admin configuration exists
if (!process.env.ADMIN_EMAILS || !process.env.ADMIN_EMAILS.trim()) {
  process.env.ADMIN_EMAILS = 'admin@example.com';
}

// Seed a default admin user if it doesn't exist
async function ensureDefaultAdmin() {
  const email = 'admin@example.com';
  const name = 'Admin';
  const password = 'admin123';
  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (!rows.length) {
    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash]);
    // No need to store role in DB; admin is derived via ADMIN_EMAILS
    console.log('Default admin user created: admin@example.com / admin123');
  }
}

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/billing', billingRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

ensureDefaultAdmin()
  .catch(err => console.error('Failed to ensure default admin:', err))
  .finally(() => {
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  });
