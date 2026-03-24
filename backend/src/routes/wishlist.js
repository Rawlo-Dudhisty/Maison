// wishlist.js
const router = require('express').Router();
const { query } = require('../config/database');

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT wi.*, p.name, p.slug, p.price, p.mrp, p.images, p.rating, b.name AS brand_name
       FROM wishlist_items wi
       JOIN products p ON wi.product_id = p.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE wi.user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post('/:productId', async (req, res, next) => {
  try {
    await query(
      'INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, req.params.productId]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/:productId', async (req, res, next) => {
  try {
    await query('DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2', [req.user.id, req.params.productId]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
