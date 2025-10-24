import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;
  const params = [];
  let sql = 'SELECT id, name, description, image_url, category, price, stock FROM products WHERE 1=1';
  if (q) { sql += ' AND (name LIKE ? OR description LIKE ?)'; params.push(`%${q}%`, `%${q}%`); }
  if (category) { sql += ' AND category = ?'; params.push(category); }
  if (minPrice) { sql += ' AND price >= ?'; params.push(Number(minPrice)); }
  if (maxPrice) { sql += ' AND price <= ?'; params.push(Number(maxPrice)); }
  sql += ' ORDER BY name ASC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

router.post('/', requireAuth, requireAdmin,
  body('name').isLength({ min: 2 }),
  body('price').isFloat({ gt: 0 }),
  body('stock').isInt({ min: 0 }),
  body('imageUrl').optional().isURL().withMessage('imageUrl must be a valid URL'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, description, category, price, stock, imageUrl } = req.body;
    const [result] = await pool.query('INSERT INTO products (name, description, image_url, category, price, stock) VALUES (?, ?, ?, ?, ?, ?)', [name, description || '', imageUrl || null, category || null, price, stock]);
    res.status(201).json({ id: result.insertId });
  }
);

router.put('/:id', requireAuth, requireAdmin,
  body('price').optional().isFloat({ gt: 0 }),
  body('stock').optional().isInt({ min: 0 }),
  body('imageUrl').optional().isURL().withMessage('imageUrl must be a valid URL'),
  async (req, res) => {
    const { id } = req.params;
    const { name, description, category, price, stock, imageUrl } = req.body;
    const fields = [];
    const params = [];
    if (name !== undefined) { fields.push('name = ?'); params.push(name); }
    if (description !== undefined) { fields.push('description = ?'); params.push(description); }
    if (imageUrl !== undefined) { fields.push('image_url = ?'); params.push(imageUrl); }
    if (category !== undefined) { fields.push('category = ?'); params.push(category); }
    if (price !== undefined) { fields.push('price = ?'); params.push(price); }
    if (stock !== undefined) { fields.push('stock = ?'); params.push(stock); }
    if (!fields.length) return res.status(400).json({ error: 'No fields to update' });
    params.push(id);
    await pool.query(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, params);
    res.json({ updated: true });
  }
);

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    // Remove from carts to avoid cart FK issues
    await pool.query('DELETE FROM cart_items WHERE product_id = ?', [id]);
    // Attempt product deletion
    await pool.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ deleted: true });
  } catch (e) {
    // MySQL ER_ROW_IS_REFERENCED_2: foreign key constraint prevents delete (e.g., order_items reference)
    if (e && (e.code === 'ER_ROW_IS_REFERENCED_2' || e.errno === 1451)) {
      return res.status(409).json({ error: 'Cannot delete product because it is referenced by existing orders' });
    }
    // Other errors
    return res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
