import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  const userId = req.user.id;
  const [rows] = await pool.query(
    `SELECT c.product_id AS productId, p.name, p.price, c.quantity
     FROM cart_items c JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ?`,
    [userId]
  );
  res.json(rows);
});

router.post('/add',
  body('productId').isInt({ min: 1 }),
  body('quantity').isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = req.user.id;
    const { productId, quantity } = req.body;
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [userId, productId, quantity]
    );
    res.status(201).json({ added: true });
  }
);

router.put('/update',
  body('productId').isInt({ min: 1 }),
  body('quantity').isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = req.user.id;
    const { productId, quantity } = req.body;
    await pool.query('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [quantity, userId, productId]);
    res.json({ updated: true });
  }
);

router.delete('/:productId', async (req, res) => {
  const userId = req.user.id;
  const { productId } = req.params;
  await pool.query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
  res.json({ deleted: true });
});

export default router;
