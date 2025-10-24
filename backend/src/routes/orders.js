import { Router } from 'express';
import pool from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', async (req, res) => {
  const userId = req.user.id;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [cart] = await conn.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock
       FROM cart_items c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ? FOR UPDATE`, [userId]
    );
    if (!cart.length) throw new Error('Cart is empty');

    for (const item of cart) {
      if (item.quantity > item.stock) throw new Error('Insufficient stock for product ' + item.product_id);
    }

    const subtotal = cart.reduce((s, it) => s + Number(it.price) * Number(it.quantity), 0);
    const tax = +(subtotal * 0.05).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);
    const [orderRes] = await conn.query('INSERT INTO orders (user_id, status, total_amount) VALUES (?, ?, ?)', [userId, 'confirmed', total]);
    const orderId = orderRes.insertId;

    for (const item of cart) {
      await conn.query('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)', [orderId, item.product_id, item.quantity, item.price]);
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    await conn.commit();
    res.status(201).json({ orderId });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ error: e.message });
  } finally {
    conn.release();
  }
});

router.get('/', async (req, res) => {
  const userId = req.user.id;
  const [rows] = await pool.query('SELECT id, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  res.json(rows);
});

export default router;
