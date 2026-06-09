const { Pool } = require('pg');
require('dotenv').config();

console.log('\n🔍 Memverifikasi Koneksi Database...\n');
console.log('Configuration:');
console.log(`  Host: ${process.env.DB_HOST}`);
console.log(`  Port: ${process.env.DB_PORT}`);
console.log(`  Database: ${process.env.DB_NAME}`);
console.log(`  User: ${process.env.DB_USER}`);
console.log('');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function verifyConnection() {
  try {
    // Test basic connection
    console.log('1️⃣  Testing database connection...');
    const result = await pool.query('SELECT NOW()');
    console.log('   ✓ Connection successful!\n');

    // Check tables
    console.log('2️⃣  Checking for required tables...');
    const tables = ['customers', 'transactions', 'products'];
    const tableQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema='public' 
      AND table_type='BASE TABLE'
    `;
    const tableResult = await pool.query(tableQuery);
    const existingTables = tableResult.rows.map(row => row.table_name);
    
    let allTablesExist = true;
    for (const table of tables) {
      if (existingTables.includes(table)) {
        console.log(`   ✓ Table '${table}' exists`);
      } else {
        console.log(`   ✗ Table '${table}' NOT FOUND`);
        allTablesExist = false;
      }
    }
    console.log('');

    if (!allTablesExist) {
      console.log('⚠️  Some tables are missing!');
      console.log('   You need to import the SQL file first.');
      console.log('   Command: psql -U postgres -d dw_penjualan < dw_penjualan.sql\n');
      process.exit(1);
    }

    // Check data count
    console.log('3️⃣  Checking data availability...');
    
    const customerCount = await pool.query('SELECT COUNT(*) as count FROM customers');
    console.log(`   • Customers: ${customerCount.rows[0].count} records`);
    
    const transactionCount = await pool.query('SELECT COUNT(*) as count FROM transactions');
    console.log(`   • Transactions: ${transactionCount.rows[0].count} records`);
    
    const productCount = await pool.query('SELECT COUNT(*) as count FROM products');
    console.log(`   • Products: ${productCount.rows[0].count} records`);
    console.log('');

    console.log('✅ All verifications passed!\n');
    console.log('You can now run: npm start\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nPossible issues:');
    console.log('  1. PostgreSQL is not running');
    console.log('  2. Database credentials are wrong');
    console.log('  3. Database does not exist');
    console.log('  4. Database is not accessible\n');
    process.exit(1);
  } finally {
    await pool.end();
  }
}

verifyConnection();
