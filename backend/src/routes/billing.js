import { Router } from 'express';
import pool from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/invoice/:orderId', async (req, res) => {
  const userId = req.user.id;
  const { orderId } = req.params;
  const [orders] = await pool.query('SELECT id, user_id, status, created_at FROM orders WHERE id = ?', [orderId]);
  if (!orders.length || orders[0].user_id !== userId) return res.status(404).json({ error: 'Not found' });
  const [items] = await pool.query(
    `SELECT oi.product_id, p.name, oi.quantity, oi.price
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`, [orderId]
  );
  const subtotal = items.reduce((s, it) => s + it.quantity * it.price, 0);
  const tax = +(subtotal * 0.05).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);
  res.json({ orderId: Number(orderId), createdAt: orders[0].created_at, items, subtotal, tax, total });
});

export default router;
