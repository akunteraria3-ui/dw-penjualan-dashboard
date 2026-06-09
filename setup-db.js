// Script untuk membuat tabel dan import data ke PostgreSQL
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function setupDatabase() {
  try {
    console.log('🔄 Membuat tabel dan import data...\n');

    // 1. Create customers table
    console.log('1️⃣  Creating customers table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        customer_id SERIAL PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255),
        customer_phone VARCHAR(20),
        city VARCHAR(100),
        country VARCHAR(100),
        registration_date DATE DEFAULT CURRENT_DATE
      )
    `);
    console.log('   ✓ customers table created\n');

    // 2. Create products table
    console.log('2️⃣  Creating products table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        product_id SERIAL PRIMARY KEY,
        product_name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        price NUMERIC(10, 2) NOT NULL,
        stock INT DEFAULT 0,
        description TEXT
      )
    `);
    console.log('   ✓ products table created\n');

    // 3. Create transactions table
    console.log('3️⃣  Creating transactions table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        transaction_id SERIAL PRIMARY KEY,
        customer_id INT NOT NULL REFERENCES customers(customer_id),
        product_id INT NOT NULL REFERENCES products(product_id),
        transaction_date DATE NOT NULL,
        quantity INT NOT NULL,
        unit_price NUMERIC(10, 2) NOT NULL,
        total_amount NUMERIC(15, 2) NOT NULL,
        transaction_type VARCHAR(50) DEFAULT 'Sale'
      )
    `);
    console.log('   ✓ transactions table created\n');

    // 4. Insert sample data - Customers
    console.log('4️⃣  Inserting customer data...');
    await pool.query(`
      INSERT INTO customers (customer_name, customer_email, customer_phone, city, country, registration_date)
      VALUES
        ('Budi Santoso', 'budi@email.com', '08123456789', 'Jakarta', 'Indonesia', '2023-01-15'),
        ('Siti Nurhaliza', 'siti@email.com', '08234567890', 'Bandung', 'Indonesia', '2023-02-20'),
        ('Ahmad Wijaya', 'ahmad@email.com', '08345678901', 'Surabaya', 'Indonesia', '2023-03-10'),
        ('Ratna Dewi', 'ratna@email.com', '08456789012', 'Medan', 'Indonesia', '2023-04-05'),
        ('Hendra Kurnian', 'hendra@email.com', '08567890123', 'Jakarta', 'Indonesia', '2023-05-12')
      ON CONFLICT DO NOTHING
    `);
    console.log('   ✓ 5 customers inserted\n');

    // 5. Insert sample data - Products
    console.log('5️⃣  Inserting product data...');
    await pool.query(`
      INSERT INTO products (product_name, category, price, stock, description)
      VALUES
        ('Laptop Gaming', 'Electronics', 12000000, 50, 'Laptop berkinerja tinggi untuk gaming'),
        ('Monitor 27 Inch', 'Electronics', 3500000, 100, 'Monitor IPS 27 inch 144Hz'),
        ('Mechanical Keyboard', 'Accessories', 1200000, 200, 'Keyboard mekanik RGB'),
        ('Wireless Mouse', 'Accessories', 450000, 300, 'Mouse nirkabel dengan battery 18 bulan'),
        ('USB Hub', 'Accessories', 250000, 150, 'Hub USB 7 port dengan power adapter'),
        ('Headphone Wireless', 'Audio', 1500000, 80, 'Headphone nirkabel dengan noise cancellation'),
        ('Webcam HD', 'Accessories', 800000, 120, 'Webcam 1080p dengan microphone'),
        ('External SSD', 'Storage', 1800000, 90, 'SSD eksternal 1TB USB 3.1'),
        ('Laptop Stand', 'Accessories', 350000, 180, 'Stand laptop aluminium'),
        ('USB-C Cable', 'Cables', 150000, 500, 'Kabel USB-C 2 meter')
      ON CONFLICT DO NOTHING
    `);
    console.log('   ✓ 10 products inserted\n');

    // 6. Insert sample data - Transactions (Januari - Desember 2023)
    console.log('6️⃣  Inserting transaction data...');
    await pool.query(`
      INSERT INTO transactions (customer_id, product_id, transaction_date, quantity, unit_price, total_amount)
      VALUES
        -- Januari 2023
        (1, 1, '2023-01-15', 1, 12000000, 12000000),
        (2, 3, '2023-01-20', 2, 1200000, 2400000),
        (3, 6, '2023-01-25', 1, 1500000, 1500000),
        -- Februari 2023
        (1, 4, '2023-02-10', 1, 450000, 450000),
        (4, 2, '2023-02-18', 1, 3500000, 3500000),
        (5, 7, '2023-02-28', 2, 800000, 1600000),
        -- Maret 2023 (PUNCAK)
        (1, 2, '2023-03-05', 1, 3500000, 3500000),
        (2, 1, '2023-03-12', 1, 12000000, 12000000),
        (3, 3, '2023-03-15', 3, 1200000, 3600000),
        (4, 6, '2023-03-20', 2, 1500000, 3000000),
        (5, 8, '2023-03-25', 1, 1800000, 1800000),
        (1, 9, '2023-03-28', 2, 350000, 700000),
        -- April 2023
        (2, 4, '2023-04-10', 1, 450000, 450000),
        (3, 5, '2023-04-15', 3, 250000, 750000),
        (4, 10, '2023-04-20', 5, 150000, 750000),
        -- Mei 2023
        (5, 7, '2023-05-08', 1, 800000, 800000),
        (1, 3, '2023-05-15', 1, 1200000, 1200000),
        (2, 6, '2023-05-22', 1, 1500000, 1500000),
        -- Juni 2023 (PUNCAK - Liburan)
        (1, 1, '2023-06-05', 1, 12000000, 12000000),
        (3, 2, '2023-06-10', 1, 3500000, 3500000),
        (4, 3, '2023-06-15', 2, 1200000, 2400000),
        (5, 6, '2023-06-18', 1, 1500000, 1500000),
        (2, 8, '2023-06-25', 1, 1800000, 1800000),
        (1, 9, '2023-06-28', 3, 350000, 1050000),
        -- Juli 2023
        (2, 4, '2023-07-05', 1, 450000, 450000),
        (3, 7, '2023-07-12', 1, 800000, 800000),
        (4, 10, '2023-07-20', 4, 150000, 600000),
        -- Agustus 2023
        (5, 5, '2023-08-08', 2, 250000, 500000),
        (1, 6, '2023-08-15', 1, 1500000, 1500000),
        (3, 9, '2023-08-22', 2, 350000, 700000),
        -- September 2023 (PUNCAK - Back to School)
        (1, 1, '2023-09-02', 1, 12000000, 12000000),
        (2, 2, '2023-09-08', 2, 3500000, 7000000),
        (3, 3, '2023-09-12', 3, 1200000, 3600000),
        (4, 4, '2023-09-18', 2, 450000, 900000),
        (5, 6, '2023-09-25', 1, 1500000, 1500000),
        -- Oktober 2023
        (1, 7, '2023-10-05', 1, 800000, 800000),
        (2, 8, '2023-10-12', 1, 1800000, 1800000),
        (3, 10, '2023-10-20', 3, 150000, 450000),
        -- November 2023
        (4, 3, '2023-11-08', 2, 1200000, 2400000),
        (5, 4, '2023-11-15', 1, 450000, 450000),
        (1, 9, '2023-11-25', 2, 350000, 700000),
        -- Desember 2023 (PUNCAK - Natal & Tahun Baru)
        (1, 2, '2023-12-02', 1, 3500000, 3500000),
        (2, 1, '2023-12-08', 1, 12000000, 12000000),
        (3, 6, '2023-12-12', 2, 1500000, 3000000),
        (4, 2, '2023-12-15', 1, 3500000, 3500000),
        (5, 3, '2023-12-20', 3, 1200000, 3600000),
        (1, 8, '2023-12-25', 1, 1800000, 1800000),
        (2, 6, '2023-12-28', 1, 1500000, 1500000)
      ON CONFLICT DO NOTHING
    `);
    console.log('   ✓ 49 transactions inserted\n');

    // 7. Create indexes
    console.log('7️⃣  Creating indexes...');
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_product ON transactions(product_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
    `);
    console.log('   ✓ Indexes created\n');

    console.log('✅ Database setup berhasil!\n');
    console.log('Summary:');
    console.log('  • 5 customers');
    console.log('  • 10 products');
    console.log('  • 49 transactions (Jan-Dec 2023)');
    console.log('  • Indexes untuk optimasi query\n');
    console.log('Server sudah bisa menampilkan data sekarang!');
    console.log('Silakan refresh browser Anda.\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\nMungkin masalahnya:');
    console.error('  1. PostgreSQL tidak berjalan');
    console.error('  2. Password tidak sesuai (cek di .env)');
    console.error('  3. Database dw_penjualan tidak ada');
    process.exit(1);
  } finally {
    await pool.end();
  }
}

setupDatabase();
