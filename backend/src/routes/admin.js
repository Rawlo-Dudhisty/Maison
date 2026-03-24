const router = require('express').Router();
const { query } = require('../config/database');
const { authorizeAdmin } = require('../middleware/auth');

router.use(authorizeAdmin);

router.get('/stats', async (req, res, next) => {
  try {
    const [orders, revenue, users, products] = await Promise.all([
      query("SELECT COUNT(*) FROM orders WHERE created_at > NOW() - INTERVAL '30 days'"),
      query("SELECT COALESCE(SUM(total),0) AS total FROM orders WHERE status != 'cancelled' AND created_at > NOW() - INTERVAL '30 days'"),
      query("SELECT COUNT(*) FROM users WHERE created_at > NOW() - INTERVAL '30 days'"),
      query('SELECT COUNT(*) FROM products WHERE is_active = true'),
    ]);
    res.json({
      orders: parseInt(orders.rows[0].count),
      revenue: parseFloat(revenue.rows[0].total),
      newUsers: parseInt(users.rows[0].count),
      activeProducts: parseInt(products.rows[0].count),
    });
  } catch (err) { next(err); }
});

router.get('/orders', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT o.*, u.name AS user_name, u.email FROM orders o
       JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 50`
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const result = await query(
      'UPDATE orders SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
