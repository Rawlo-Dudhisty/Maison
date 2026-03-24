const router = require('express').Router();
const { query } = require('../config/database');

// GET profile
router.get('/profile', async (req, res, next) => {
  try {
    const result = await query('SELECT id, email, name, phone, avatar_url, role, created_at FROM users WHERE id = $1', [req.user.id]);
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

// PUT update profile
router.put('/profile', async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const result = await query(
      'UPDATE users SET name=$1, phone=$2, updated_at=NOW() WHERE id=$3 RETURNING id,email,name,phone',
      [name, phone, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

// GET addresses
router.get('/addresses', async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) { next(err); }
});

// POST address
router.post('/addresses', async (req, res, next) => {
  try {
    const { name, phone, line1, line2, city, state, pincode, isDefault } = req.body;
    if (isDefault) await query('UPDATE addresses SET is_default=false WHERE user_id=$1', [req.user.id]);
    const result = await query(
      'INSERT INTO addresses (user_id,name,phone,line1,line2,city,state,pincode,is_default) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
      [req.user.id, name, phone, line1, line2, city, state, pincode, isDefault || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
