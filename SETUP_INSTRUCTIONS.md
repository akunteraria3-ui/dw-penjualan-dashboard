# 🚀 Panduan Setup DW Penjualan Reporting

## ✅ Checklist Pre-Setup

- [ ] PostgreSQL sudah terinstall dan berjalan
- [ ] Database `dw_penjualan` sudah ada
- [ ] Node.js v14+ terinstall
- [ ] File attachment SQL sudah tersedia

## 📝 Step-by-Step Setup

### Step 1: Pastikan PostgreSQL Berjalan

**Windows:**
1. Buka Services (services.msc)
2. Cari "PostgreSQL" 
3. Pastikan status adalah "Running"

**Atau buka PostgreSQL Command Line:**
```bash
psql -U postgres -h localhost
```

Jika berhasil, Anda akan melihat prompt `postgres=#`

### Step 2: Verifikasi Database & Tabel

```sql
-- Koneksi ke postgres
psql -U postgres -h localhost

-- Cek apakah database dw_penjualan sudah ada
\l

-- Jika belum ada, buat database baru
CREATE DATABASE dw_penjualan;

-- Hubungkan ke database
\c dw_penjualan

-- Cek tabel yang ada
\dt

-- Jika belum ada tabel, lanjut ke Step 3
```

### Step 3: Import Data SQL (Jika Belum Ada Data)

1. Buka PostgreSQL Command Line atau PgAdmin
2. Restore dari file backup SQL:

```bash
psql -U postgres -h localhost -d dw_penjualan < "path\to\dw_penjualan.sql"
```

**Atau di pgAdmin:**
1. Klik kanan database `dw_penjualan`
2. Pilih "Restore"
3. Pilih file SQL
4. Klik "Restore"

### Step 4: Verifikasi Struktur Tabel

Buka psql atau PgAdmin dan jalankan:

```sql
-- Koneksi ke dw_penjualan
\c dw_penjualan

-- Lihat semua tabel
\dt

-- Lihat struktur customers
\d customers

-- Lihat struktur transactions
\d transactions

-- Lihat struktur products
\d products

-- Cek jumlah data
SELECT COUNT(*) as total_customers FROM customers;
SELECT COUNT(*) as total_transactions FROM transactions;
SELECT COUNT(*) as total_products FROM products;
```

### Step 5: Install & Setup Aplikasi

1. **Buka Terminal/PowerShell** di folder `d:\muhammad hanafi\pert12`

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Verifikasi file .env:**
   - Buka file `.env`
   - Pastikan semua konfigurasi benar:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=dw_penjualan
   DB_USER=postgres
   DB_PASSWORD=root
   PORT=3000
   ```

4. **Jalankan aplikasi:**
   ```bash
   npm start
   ```

   Atau gunakan script batch (Windows):
   ```bash
   run.bat
   ```

### Step 6: Buka di Browser

Tunggu sampai Anda melihat:
```
✓ Connected to PostgreSQL dw_penjualan
🚀 Server running on http://localhost:3000
```

Kemudian buka browser dan akses: **http://localhost:3000**

## 🔍 Troubleshooting

### ❌ Error: "ECONNREFUSED - Connection refused"

**Masalah**: PostgreSQL tidak berjalan atau credentials salah

**Solusi**:
1. Pastikan PostgreSQL service berjalan
2. Cek username, password, dan port di `.env`
3. Test koneksi manual:
   ```bash
   psql -U postgres -h localhost -c "SELECT 1"
   ```

### ❌ Error: "Database 'dw_penjualan' does not exist"

**Masalah**: Database belum ada

**Solusi**:
```bash
psql -U postgres -h localhost -c "CREATE DATABASE dw_penjualan;"
```

### ❌ Error: "Relation 'customers' does not exist"

**Masalah**: Tabel belum ada di database

**Solusi**:
1. Import file SQL:
   ```bash
   psql -U postgres -h localhost -d dw_penjualan < dw_penjualan.sql
   ```

2. Atau buat tabel secara manual (lihat file SQL)

### ❌ Error: "Port 3000 already in use"

**Masalah**: Port 3000 sudah digunakan aplikasi lain

**Solusi**:
1. Ubah PORT di `.env` ke nomor lain (misal 3001)
2. Atau stop aplikasi yang menggunakan port 3000:
   ```bash
   netstat -ano | findstr :3000
   taskkill /PID <PID> /F
   ```

### ❌ Chart tidak menampilkan data

**Masalah**: API tidak mengembalikan data

**Solusi**:
1. Buka browser console (F12)
2. Lihat error message
3. Cek apakah data ada di database:
   ```bash
   psql -U postgres -h localhost -d dw_penjualan -c "SELECT COUNT(*) FROM transactions;"
   ```

## 📊 Database Schema

Jika ingin membuat database dari awal, berikut adalah schema minimal:

```sql
-- Create customers table
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL
);

-- Create products table
CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    category VARCHAR(100)
);

-- Create transactions table
CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES customers(customer_id),
    product_id INT REFERENCES products(product_id),
    transaction_date DATE NOT NULL,
    quantity INT NOT NULL,
    total_amount NUMERIC(15, 2) NOT NULL
);
```

## 🎯 Verifikasi Instalasi Berhasil

1. Server berjalan di `http://localhost:3000` ✓
2. Dashboard menampilkan KPI ✓
3. Bisa membuka halaman Segmentasi Pelanggan ✓
4. Bisa membuka halaman Analisis Musiman ✓
5. Data tampil di semua chart ✓

Jika semua✓, maka instalasi berhasil!

## 📞 Bantuan Lebih Lanjut

- **Dokumentasi PostgreSQL**: https://www.postgresql.org/docs/
- **Node.js Documentation**: https://nodejs.org/docs/
- **Chart.js Documentation**: https://www.chartjs.org/docs/

---

**Created**: 2024
**Version**: 1.0.0
