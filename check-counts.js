const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

(async () => {
  try {
    const queries = [
      { name: 'customers', sql: 'SELECT COUNT(*) AS count FROM customers' },
      { name: 'transactions', sql: 'SELECT COUNT(*) AS count FROM transactions' },
      { name: 'products', sql: 'SELECT COUNT(*) AS count FROM products' },
      { name: 'fakta_penjualan', sql: 'SELECT COUNT(*) AS count FROM fakta_penjualan' },
      { name: 'dim_pelanggan', sql: 'SELECT COUNT(*) AS count FROM dim_pelanggan' },
      { name: 'dim_produk', sql: 'SELECT COUNT(*) AS count FROM dim_produk' },
      { name: 'dim_waktu', sql: 'SELECT COUNT(*) AS count FROM dim_waktu' },
    ];
    for (const q of queries) {
      try {
        const res = await pool.query(q.sql);
        console.log(`${q.name}:`, res.rows[0].count);
      } catch (err) {
        console.log(`${q.name}: ERROR - ${err.message}`);
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
})();
