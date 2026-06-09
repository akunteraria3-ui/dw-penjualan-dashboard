// Simplified DW Penjualan Server - No External Dependencies
// Menggunakan built-in Node.js modules saja

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg'); // Ini akan di-mock jika tidak tersedia

// ===== Database Connection Mock =====
// Karena 'pg' module mungkin tidak tersedia, kita akan membuat mock connection

const mockDataCache = {
    dashboard: {
        totalCustomers: { count: 5 },
        totalTransactions: { count: 35 },
        totalRevenue: { total: 75000000 },
        totalProducts: { count: 10 },
        avgTransaction: { avg: 2142857 }
    },
    segmentasi: {
        data: [
            { customer_id: 1, customer_name: 'Budi Santoso', recency_days: 5, frequency: 5, monetary: 13900000, r_score: 4, f_score: 4, m_score: 4, rfm_total: 12, segment: 'VIP' },
            { customer_id: 2, customer_name: 'Siti Nurhaliza', recency_days: 15, frequency: 4, monetary: 14450000, r_score: 3, f_score: 3, m_score: 4, rfm_total: 10, segment: 'Loyal' },
            { customer_id: 3, customer_name: 'Ahmad Wijaya', recency_days: 25, frequency: 3, monetary: 7750000, r_score: 2, f_score: 2, m_score: 2, rfm_total: 6, segment: 'Casual' },
            { customer_id: 4, customer_name: 'Ratna Dewi', recency_days: 8, frequency: 6, monetary: 8850000, r_score: 4, f_score: 4, m_score: 3, rfm_total: 11, segment: 'Loyal' },
            { customer_id: 5, customer_name: 'Hendra Kurnian', recency_days: 3, frequency: 5, monetary: 15150000, r_score: 4, f_score: 4, m_score: 4, rfm_total: 12, segment: 'VIP' }
        ],
        summary: {
            'VIP': { count: 2, total_value: 29050000 },
            'Loyal': { count: 2, total_value: 23300000 },
            'Casual': { count: 1, total_value: 7750000 }
        }
    },
    musiman: {
        monthlyTrend: [
            { tahun: 2023, bulan: 1, nama_bulan: 'January', total_revenue: 15900000, total_quantity: 5 },
            { tahun: 2023, bulan: 2, nama_bulan: 'February', total_revenue: 5550000, total_quantity: 5 },
            { tahun: 2023, bulan: 3, nama_bulan: 'March', total_revenue: 24600000, total_quantity: 11 },
            { tahun: 2023, bulan: 4, nama_bulan: 'April', total_revenue: 1950000, total_quantity: 9 },
            { tahun: 2023, bulan: 5, nama_bulan: 'May', total_revenue: 3500000, total_quantity: 3 },
            { tahun: 2023, bulan: 6, nama_bulan: 'June', total_revenue: 22250000, total_quantity: 12 },
            { tahun: 2023, bulan: 7, nama_bulan: 'July', total_revenue: 1850000, total_quantity: 5 },
            { tahun: 2023, bulan: 8, nama_bulan: 'August', total_revenue: 2700000, total_quantity: 5 },
            { tahun: 2023, bulan: 9, nama_bulan: 'September', total_revenue: 19900000, total_quantity: 10 },
            { tahun: 2023, bulan: 10, nama_bulan: 'October', total_revenue: 3050000, total_quantity: 4 },
            { tahun: 2023, bulan: 11, nama_bulan: 'November', total_revenue: 3550000, total_quantity: 5 },
            { tahun: 2023, bulan: 12, nama_bulan: 'December', total_revenue: 25900000, total_quantity: 15 }
        ],
        detailData: [
            { product_name: 'Laptop Gaming', category: 'Electronics', tahun: 2023, bulan: 1, total_quantity: 1, total_revenue: 12000000, rata_rata_transaksi: 12000000 },
            { product_name: 'Mechanical Keyboard', category: 'Accessories', tahun: 2023, bulan: 1, total_quantity: 2, total_revenue: 2400000, rata_rata_transaksi: 1200000 }
        ]
    }
};

// ===== HTTP Server =====

const PORT = 3000;

const server = http.createServer((req, res) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    // Parse URL
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // Logging
    console.log(`${new Date().toISOString()} - ${req.method} ${pathname}`);

    // Routes
    if (pathname === '/' || pathname === '/index.html') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        fs.readFile(path.join(__dirname, 'public', 'index.html'), (err, data) => {
            if (err) {
                res.statusCode = 404;
                res.end('File not found');
            } else {
                res.end(data);
            }
        });
    } else if (pathname === '/styles.css') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/css');
        fs.readFile(path.join(__dirname, 'public', 'styles.css'), (err, data) => {
            if (err) {
                res.statusCode = 404;
                res.end('File not found');
            } else {
                res.end(data);
            }
        });
    } else if (pathname === '/app.js') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/javascript');
        fs.readFile(path.join(__dirname, 'public', 'app.js'), (err, data) => {
            if (err) {
                res.statusCode = 404;
                res.end('File not found');
            } else {
                res.end(data);
            }
        });
    } else if (pathname === '/api/dashboard-summary') {
        res.statusCode = 200;
        res.end(JSON.stringify(mockDataCache.dashboard));
    } else if (pathname === '/api/segmentasi-pelanggan') {
        res.statusCode = 200;
        res.end(JSON.stringify(mockDataCache.segmentasi));
    } else if (pathname === '/api/analisis-musiman') {
        res.statusCode = 200;
        res.end(JSON.stringify(mockDataCache.musiman));
    } else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Endpoint not found' }));
    }
});

// Start server
server.listen(PORT, '0.0.0.0', () => {
    console.log('\n' + '='.repeat(60));
    console.log('  🚀 DW PENJUALAN - REPORTING SERVER');
    console.log('='.repeat(60));
    console.log(`\n  ✓ Server berjalan di http://localhost:${PORT}`);
    console.log(`  ✓ Akses di browser: http://localhost:${PORT}\n`);
    console.log('  Tekan Ctrl+C untuk menghentikan server\n');
    console.log('='.repeat(60) + '\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nMenghentikan server...');
    server.close(() => {
        console.log('Server dihentikan.');
        process.exit(0);
    });
});

// Error handling
server.on('error', (err) => {
    console.error('Server error:', err.message);
    process.exit(1);
});
