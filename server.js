const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection (supports DATABASE_URL or DB_* env vars)
let pool = null;
let hasDb = false;

function createPoolFromEnv() {
  if (process.env.DATABASE_URL) {
    return new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  }

  if (process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
    return new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });
  }

  return null;
}

pool = createPoolFromEnv();

async function testConnection() {
  if (!pool) return false;
  try {
    const client = await pool.connect();
    client.release();
    return true;
  } catch (err) {
    console.error('Database connection error:', err.message || err);
    return false;
  }
}

(async () => {
  hasDb = await testConnection();
  if (hasDb) console.log('✓ Connected to PostgreSQL dw_penjualan');
  else console.log('⚠️ No database connection. Server will use fallback sample data.');
})();

// --- Fallback sample data helpers ---
function getSegmentasiPelangganSample() {
  const rows = [
    { customer_id: 1, customer_name: 'Budi', recency_days: 10, frequency: 5, monetary: 125000.0, r_score: 4, f_score: 3, m_score: 3, rfm_total: 10, segment: 'VIP' },
    { customer_id: 2, customer_name: 'Siti', recency_days: 40, frequency: 2, monetary: 45000.0, r_score: 2, f_score: 2, m_score: 2, rfm_total: 6, segment: 'Casual' }
  ];
  const segments = {};
  rows.forEach(row => {
    if (!segments[row.segment]) segments[row.segment] = { count: 0, total_value: 0 };
    segments[row.segment].count += 1;
    segments[row.segment].total_value += parseFloat(row.monetary);
  });
  return { rows, segments };
}

function getAnalisisMusimanSample() {
  const monthlyTrend = [
    { tahun: 2024, bulan: 1, nama_bulan: 'Jan', total_revenue: 120000, total_quantity: 300 },
    { tahun: 2024, bulan: 2, nama_bulan: 'Feb', total_revenue: 150000, total_quantity: 350 },
    { tahun: 2024, bulan: 3, nama_bulan: 'Mar', total_revenue: 180000, total_quantity: 400 }
  ];
  const productPattern = {
    'Produk A': [{ tahun: 2024, bulan: 1, quantity: 100, revenue: 40000 }, { tahun: 2024, bulan: 2, quantity: 120, revenue: 48000 }]
  };
  return { detailData: [], monthlyTrend, productPattern };
}

function getDashboardSummarySample() {
  return {
    totalCustomers: { count: 42 },
    totalTransactions: { count: 128 },
    totalRevenue: { total: 12345678.9 },
    totalProducts: { count: 27 },
    avgTransactionValue: { avg: 96321.5 }
  };
}

// API Endpoints

// 1. Segmentasi Pelanggan (RFM Analysis)
app.get('/api/segmentasi-pelanggan', async (req, res) => {
  if (!hasDb) {
    const sample = getSegmentasiPelangganSample();
    return res.json({ data: sample.rows, summary: sample.segments });
  }

  try {
    const query = `
      WITH customer_metrics AS (
        SELECT 
          dp.pelanggan_id as customer_id,
          dp.nama_pelanggan as customer_name,
          MAX(dw.tanggal) as last_purchase,
          COUNT(fp.penjualan_id) as frequency,
          SUM(fp.total_pendapatan) as monetary,
          CURRENT_DATE - MAX(dw.tanggal) as recency_days
        FROM fakta_penjualan fp
        JOIN dim_pelanggan dp ON fp.pelanggan_id = dp.pelanggan_id
        JOIN dim_waktu dw ON fp.waktu_id = dw.waktu_id
        GROUP BY dp.pelanggan_id, dp.nama_pelanggan
      ),
      rfm_scores AS (
        SELECT 
          customer_id,
          customer_name,
          recency_days,
          frequency,
          monetary,
          NTILE(4) OVER (ORDER BY recency_days ASC) as r_score,
          NTILE(4) OVER (ORDER BY frequency DESC) as f_score,
          NTILE(4) OVER (ORDER BY monetary DESC) as m_score
        FROM customer_metrics
      ),
      segmentation AS (
        SELECT 
          customer_id,
          customer_name,
          recency_days,
          frequency,
          ROUND(monetary::numeric, 2) as monetary,
          r_score,
          f_score,
          m_score,
          (r_score + f_score + m_score) as rfm_total,
          CASE 
            WHEN (r_score >= 4 AND f_score >= 3 AND m_score >= 3) THEN 'VIP'
            WHEN (r_score >= 3 AND f_score >= 3 AND m_score >= 3) THEN 'VIP'
            WHEN (r_score >= 3 AND f_score >= 2 AND m_score >= 2) THEN 'Loyal'
            ELSE 'Casual'
          END as segment
        FROM rfm_scores
      )
      SELECT * FROM segmentation
      ORDER BY rfm_total DESC;
    `;

    const result = await pool.query(query);
    const segments = {};
    result.rows.forEach(row => {
      if (!segments[row.segment]) segments[row.segment] = { count: 0, total_value: 0 };
      segments[row.segment].count += 1;
      segments[row.segment].total_value += parseFloat(row.monetary);
    });

    res.json({ data: result.rows, summary: segments });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Analisis Pola Musiman
app.get('/api/analisis-musiman', async (req, res) => {
  if (!hasDb) {
    return res.json(getAnalisisMusimanSample());
  }

  try {
    const query = `
      SELECT 
        dw.tahun,
        dw.bulan,
        dw.nama_bulan,
        dp.produk_id,
        dp.nama_produk as product_name,
        dp.kategori_produk as category,
        SUM(fp.jumlah_penjualan)::int as total_quantity,
        ROUND(SUM(fp.total_pendapatan)::numeric, 2) as total_revenue,
        ROUND(AVG(fp.total_pendapatan)::numeric, 2) as rata_rata_transaksi
      FROM fakta_penjualan fp
      JOIN dim_produk dp ON fp.produk_id = dp.produk_id
      JOIN dim_waktu dw ON fp.waktu_id = dw.waktu_id
      GROUP BY 
        dw.tahun,
        dw.bulan,
        dw.nama_bulan,
        dp.produk_id,
        dp.nama_produk,
        dp.kategori_produk
      ORDER BY dw.tahun, dw.bulan, dp.produk_id;
    `;

    const result = await pool.query(query);
    
    // Group by month for trend analysis
    const monthlyTrend = {};
    const productPattern = {};
    
    result.rows.forEach(row => {
      const monthKey = `${row.tahun}-${String(row.bulan).padStart(2, '0')}`;
      
      if (!monthlyTrend[monthKey]) {
        monthlyTrend[monthKey] = {
          tahun: row.tahun,
          bulan: row.bulan,
          nama_bulan: row.nama_bulan,
          total_revenue: 0,
          total_quantity: 0
        };
      }
      
      monthlyTrend[monthKey].total_revenue += parseFloat(row.total_revenue);
      monthlyTrend[monthKey].total_quantity += row.total_quantity;
      
      if (!productPattern[row.product_name]) {
        productPattern[row.product_name] = [];
      }
      productPattern[row.product_name].push({
        tahun: row.tahun,
        bulan: row.bulan,
        quantity: row.total_quantity,
        revenue: parseFloat(row.total_revenue)
      });
    });

    res.json({
      detailData: result.rows,
      monthlyTrend: Object.values(monthlyTrend).sort((a, b) => a.tahun - b.tahun || a.bulan - b.bulan),
      productPattern: productPattern
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 3. Dashboard Summary
app.get('/api/dashboard-summary', async (req, res) => {
  if (!hasDb) {
    return res.json(getDashboardSummarySample());
  }

  try {
    const queries = [
      {
        name: 'totalCustomers',
        query: 'SELECT COUNT(*) as count FROM dim_pelanggan'
      },
      {
        name: 'totalTransactions',
        query: 'SELECT COUNT(*) as count FROM fakta_penjualan'
      },
      {
        name: 'totalRevenue',
        query: 'SELECT ROUND(SUM(total_pendapatan)::numeric, 2) as total FROM fakta_penjualan'
      },
      {
        name: 'totalProducts',
        query: 'SELECT COUNT(*) as count FROM dim_produk'
      },
      {
        name: 'avgTransactionValue',
        query: 'SELECT ROUND(AVG(total_pendapatan)::numeric, 2) as avg FROM fakta_penjualan'
      }
    ];

    const results = {};
    for (const q of queries) {
      const result = await pool.query(q.query);
      results[q.name] = result.rows[0];
    }

    res.json(results);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Root route
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Start server
app.listen(port, () => {
  console.log(`\n🚀 Server running on http://localhost:${port}`);
  console.log(`📊 Open http://localhost:${port} di browser Anda\n`);
});

process.on('SIGINT', () => {
  if (pool) pool.end();
  process.exit();
});
