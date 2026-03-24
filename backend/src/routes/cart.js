// cart.js
const router = require('express').Router();
const { query } = require('../config/database');

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT ci.*, p.name, p.slug, p.price, p.mrp, p.images, b.name AS brand_name
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE ci.user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { productId, size, color, quantity = 1 } = req.body;
    const result = await query(
      `INSERT INTO cart_items (user_id, product_id, size, color, quantity)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, product_id, size, color)
       DO UPDATE SET quantity = cart_items.quantity + $5
       RETURNING *`,
      [req.user.id, productId, size, color, quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) {
      await query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
      return res.json({ deleted: true });
    }
    const result = await query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [quantity, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/', async (req, res, next) => {
  try {
    await query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
