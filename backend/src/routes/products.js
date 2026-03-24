const router = require('express').Router();
const { query } = require('../config/database');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

// GET /api/products - List with filters
router.get('/', async (req, res, next) => {
  try {
    const {
      category, brand, minPrice, maxPrice, sort = 'popular',
      search, tag, page = 1, limit = 20
    } = req.query;

    const offset = (page - 1) * limit;
    let conditions = ['p.is_active = true'];
    let params = [];
    let idx = 1;

    if (category) { conditions.push(`c.slug = $${idx++}`); params.push(category); }
    if (brand) { conditions.push(`b.slug = $${idx++}`); params.push(brand); }
    if (minPrice) { conditions.push(`p.price >= $${idx++}`); params.push(minPrice); }
    if (maxPrice) { conditions.push(`p.price <= $${idx++}`); params.push(maxPrice); }
    if (tag) { conditions.push(`p.tag = $${idx++}`); params.push(tag); }
    if (search) {
      conditions.push(`(p.name ILIKE $${idx} OR b.name ILIKE $${idx})`);
      params.push(`%${search}%`); idx++;
    }

    const orderMap = {
      popular: 'p.review_count DESC',
      rating: 'p.rating DESC',
      'price-asc': 'p.price ASC',
      'price-desc': 'p.price DESC',
      newest: 'p.created_at DESC',
      discount: 'p.discount_percent DESC',
    };
    const orderBy = orderMap[sort] || 'p.review_count DESC';

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await query(
      `SELECT COUNT(*) FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id ${where}`,
      params
    );

    params.push(limit, offset);
    const result = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              b.name AS brand_name, b.slug AS brand_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       ${where}
       ORDER BY ${orderBy}
       LIMIT $${idx++} OFFSET $${idx++}`,
      params
    );

    res.json({
      products: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      pages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
    });
  } catch (err) { next(err); }
});

// GET /api/products/categories
router.get('/categories', async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM categories WHERE is_active = true ORDER BY display_order');
    res.json(result.rows);
  } catch (err) { next(err); }
});

// GET /api/products/brands
router.get('/brands', async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM brands WHERE is_active = true ORDER BY name');
    res.json(result.rows);
  } catch (err) { next(err); }
});

// GET /api/products/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.slug = $1 AND p.is_active = true`,
      [req.params.slug]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Product not found' });

    // Fetch reviews
    const reviews = await query(
      `SELECT r.*, u.name AS user_name FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1 ORDER BY r.created_at DESC LIMIT 10`,
      [result.rows[0].id]
    );
    // Fetch related products
    const related = await query(
      `SELECT p.*, b.name AS brand_name FROM products p
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.category_id = $1 AND p.id != $2 AND p.is_active = true
       LIMIT 6`,
      [result.rows[0].category_id, result.rows[0].id]
    );
    res.json({ product: result.rows[0], reviews: reviews.rows, related: related.rows });
  } catch (err) { next(err); }
});

// POST /api/products (admin)
router.post('/', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const { name, description, price, mrp, stock, categoryId, brandId, images, sizes, colors, tag } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const result = await query(
      `INSERT INTO products (name, slug, description, price, mrp, stock, category_id, brand_id, images, sizes, colors, tag)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [name, slug, description, price, mrp, stock, categoryId, brandId,
       JSON.stringify(images), JSON.stringify(sizes), JSON.stringify(colors), tag]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

// PUT /api/products/:id (admin)
router.put('/:id', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const fields = ['name','description','price','mrp','stock','tag','is_active'];
    const updates = [];
    const values = [];
    let idx = 1;
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = $${idx++}`);
        values.push(req.body[field]);
      }
    }
    if (!updates.length) return res.status(400).json({ error: 'No fields to update' });
    values.push(req.params.id);
    const result = await query(
      `UPDATE products SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
