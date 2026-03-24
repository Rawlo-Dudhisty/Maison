const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

pool.on('connect', () => console.log('📦 PostgreSQL connected'));
pool.on('error', (err) => console.error('PostgreSQL error:', err));

const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (duration > 500) console.warn('Slow query detected:', { text, duration });
  return res;
};

const getClient = () => pool.connect();

module.exports = { query, getClient, pool };
