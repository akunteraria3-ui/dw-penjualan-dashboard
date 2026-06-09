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

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Test connection
pool.connect((err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('✓ Connected to PostgreSQL dw_penjualan');
  }
});

// API Endpoints

// 1. Segmentasi Pelanggan (RFM Analysis)
app.get('/api/segmentasi-pelanggan', async (req, res) => {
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
    
    // Calculate summary statistics
    const segments = {};
    result.rows.forEach(row => {
      if (!segments[row.segment]) {
        segments[row.segment] = { count: 0, total_value: 0 };
      }
      segments[row.segment].count += 1;
      segments[row.segment].total_value += parseFloat(row.monetary);
    });

    res.json({
      data: result.rows,
      summary: segments
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Analisis Pola Musiman
app.get('/api/analisis-musiman', async (req, res) => {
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
  pool.end();
  process.exit();
});
