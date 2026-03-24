const router = require('express').Router();
const { query, getClient } = require('../config/database');

// GET all orders for user
router.get('/', async (req, res, next) => {
  try {
    const orders = await query(
      `SELECT o.*, a.line1, a.city, a.state, a.pincode
       FROM orders o LEFT JOIN addresses a ON o.address_id = a.id
       WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    for (const order of orders.rows) {
      const items = await query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
      order.items = items.rows;
    }
    res.json(orders.rows);
  } catch (err) { next(err); }
});

// GET single order
router.get('/:id', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT o.*, a.name AS address_name, a.line1, a.line2, a.city, a.state, a.pincode, a.phone AS address_phone
       FROM orders o LEFT JOIN addresses a ON o.address_id = a.id
       WHERE o.id = $1 AND o.user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Order not found' });
    const items = await query('SELECT * FROM order_items WHERE order_id = $1', [req.params.id]);
    res.json({ ...result.rows[0], items: items.rows });
  } catch (err) { next(err); }
});

// POST place order
router.post('/', async (req, res, next) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const { addressId, paymentMethod, notes } = req.body;

    // Get cart items
    const cartResult = await client.query(
      `SELECT ci.*, p.price, p.mrp, p.name AS product_name, p.stock,
              b.name AS brand_name, p.images
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE ci.user_id = $1`,
      [req.user.id]
    );
    if (!cartResult.rows.length) throw { status: 400, message: 'Cart is empty' };

    // Verify stock
    for (const item of cartResult.rows) {
      if (item.stock < item.quantity) throw { status: 400, message: `${item.product_name} is out of stock` };
    }

    const subtotal = cartResult.rows.reduce((s, i) => s + (parseFloat(i.price) * i.quantity), 0);
    const total = subtotal; // free delivery
    const orderNumber = 'ORD-' + Date.now().toString().slice(-8);

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, order_number, address_id, subtotal, total, payment_method, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'confirmed') RETURNING *`,
      [req.user.id, orderNumber, addressId, subtotal, total, paymentMethod]
    );
    const order = orderResult.rows[0];

    // Insert order items & deduct stock
    for (const item of cartResult.rows) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, brand_name, image_url, size, color, quantity, unit_price, total_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [order.id, item.product_id, item.product_name, item.brand_name,
         item.images?.[0], item.size, item.color, item.quantity,
         item.price, parseFloat(item.price) * item.quantity]
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [item.quantity, item.product_id]);
    }

    // Clear cart
    await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    await client.query('COMMIT');

    const items = await query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
    res.status(201).json({ ...order, items: items.rows });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

// PATCH cancel order
router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const result = await query(
      `UPDATE orders SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND status IN ('pending','confirmed')
       RETURNING *`,
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(400).json({ error: 'Cannot cancel this order' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
