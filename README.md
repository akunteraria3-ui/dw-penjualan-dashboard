# 📊 Laporan Pengambilan Keputusan - DW Penjualan

Aplikasi web untuk analisis data penjualan dengan fokus pada **Segmentasi Pelanggan** dan **Optimasi Inventaris Berdasarkan Pola Musiman**.

## 🎯 Fitur Utama

### 1. Segmentasi Pelanggan (RFM Analysis)
- **Recency**: Seberapa baru pelanggan melakukan pembelian terakhir
- **Frequency**: Berapa sering pelanggan melakukan pembelian
- **Monetary**: Berapa banyak uang yang dibelanjakan pelanggan

**Segmen Pelanggan:**
- 🏆 **Champions**: Pelanggan terbaik dengan loyalitas tinggi
- ⭐ **Loyal Customers**: Pelanggan setia dengan pola pembelian konsisten
- 📈 **Potential Loyalists**: Pelanggan berpotensi untuk ditingkatkan
- ⚠️ **At Risk**: Pelanggan yang perlu perhatian khusus
- 💔 **Cant Lose Them**: Pelanggan mantan yang valuable

### 2. Analisis Pola Musiman
- Tren penjualan bulanan per tahun
- Analisis produk dengan fluktuasi permintaan musiman
- Rekomendasi inventory management berdasarkan pola musiman

### 3. Dashboard
- Overview KPI (Total Pelanggan, Transaksi, Revenue, dll)
- Visualisasi data menggunakan Chart.js
- Interface yang responsive dan user-friendly

## 📋 Persyaratan Sistem

- **Database**: PostgreSQL dengan database `dw_penjualan`
- **Node.js**: v14 atau lebih tinggi
- **npm**: v6 atau lebih tinggi

## 🚀 Setup & Instalasi

### 1. Instalasi Dependencies
```bash
cd "d:\muhammad hanafi\pert12"
npm install
```

### 2. Konfigurasi Database
Edit file `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dw_penjualan
DB_USER=postgres
DB_PASSWORD=root
PORT=3000
```

### 3. Struktur Database yang Diharapkan

Aplikasi mengharapkan tabel-tabel berikut di database `dw_penjualan`:

#### customers
```sql
- customer_id (PRIMARY KEY)
- customer_name
- ... (kolom lainnya)
```

#### transactions
```sql
- transaction_id (PRIMARY KEY)
- customer_id (FOREIGN KEY)
- product_id (FOREIGN KEY)
- transaction_date
- quantity
- total_amount
```

#### products
```sql
- product_id (PRIMARY KEY)
- product_name
- category
- ... (kolom lainnya)
```

### 4. Jalankan Aplikasi
```bash
npm start
```

Aplikasi akan berjalan di `http://localhost:3000`

## 📊 Endpoint API

### Dashboard
- `GET /api/dashboard-summary` - KPI ringkasan

### Segmentasi Pelanggan
- `GET /api/segmentasi-pelanggan` - RFM analysis dan segmen pelanggan

### Analisis Musiman
- `GET /api/analisis-musiman` - Tren penjualan bulanan dan pola produk

## 🎨 Struktur Folder

```
pert12/
├── server.js              # Backend Express server
├── package.json           # Dependencies
├── .env                   # Konfigurasi database
├── public/
│   ├── index.html         # Frontend HTML
│   ├── styles.css         # Styling
│   └── app.js             # JavaScript logic
└── README.md              # Dokumentasi
```

## 📈 Cara Penggunaan

### Dashboard
- Lihat KPI utama dan overview data
- Melihat distribusi pelanggan, transaksi, dan produk

### Segmentasi Pelanggan
1. Klik menu "Segmentasi Pelanggan"
2. Lihat visualisasi distribusi segmen
3. Lihat detail pelanggan per segmen dengan filter
4. Baca rekomendasi strategi marketing per segmen

### Analisis Musiman
1. Klik menu "Analisis Musiman"
2. Lihat tren penjualan bulanan (Revenue & Quantity)
3. Filter produk untuk melihat pola musiman spesifik
4. Baca rekomendasi optimasi inventory

## 🔧 Troubleshooting

### Koneksi Database Gagal
- Pastikan PostgreSQL berjalan
- Verifikasi credentials di `.env`
- Pastikan database `dw_penjualan` sudah ada

### Data Kosong
- Pastikan tabel `customers`, `transactions`, `products` sudah ada
- Import data SQL jika belum ada

### Port Sudah Digunakan
- Ubah PORT di `.env` ke nomor lain (contoh: 3001)

## 📝 Rekomendasi Bisnis

### Untuk Champions & Loyal Customers:
- VIP treatment dan exclusive offers
- Early access untuk produk baru
- Personalized communication
- Reward program yang menarik

### Untuk Potential Loyalists:
- Targeted promotions dan discounts
- Educational content tentang produk
- Regular engagement campaigns
- Limited-time offers

### Untuk At Risk:
- Win-back campaigns dengan special offers
- Request feedback dan satisfaction survey
- Incentives untuk re-engagement
- Gradual communication (jangan spam)

### Untuk Inventory Management:
- Tingkatkan safety stock di periode puncak
- Koordinasi dengan supplier untuk fleksibilitas
- Implementasi JIT untuk periode rendah
- Negosiasi harga di luar periode puncak

## 📞 Support

Untuk bantuan atau pertanyaan, hubungi tim data warehouse.

---
**Version**: 1.0.0  
**Last Updated**: 2024
