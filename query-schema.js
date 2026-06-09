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
    const tables = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name");
    console.log('TABLES:');
    tables.rows.forEach(r => console.log(' -', r.table_name));

    const specific = ['customers','transactions','products','fakta_penjualan','dim_pelanggan','dim_produk','dim_waktu'];
    for (const name of specific) {
      const exists = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position", [name]);
      console.log(`\nCOLUMNS ${name}: ${exists.rows.length}`);
      if (exists.rows.length > 0) exists.rows.forEach(r => console.log('   ', r.column_name, r.data_type));
    }
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    await pool.end();
  }
})();
