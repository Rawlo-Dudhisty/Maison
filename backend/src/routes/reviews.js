const router = require('express').Router();
const { query } = require('../config/database');
const { authenticate } = require('../middleware/auth');

router.get('/product/:productId', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT r.*, u.name AS user_name FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1 ORDER BY r.created_at DESC`,
      [req.params.productId]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { productId, rating, title, body: reviewBody } = req.body;
    const result = await query(
      `INSERT INTO reviews (product_id, user_id, rating, title, body)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [productId, req.user.id, rating, title, reviewBody]
    );
    // Update product rating
    await query(
      `UPDATE products SET
         rating = (SELECT AVG(rating) FROM reviews WHERE product_id = $1),
         review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = $1)
       WHERE id = $1`,
      [productId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
