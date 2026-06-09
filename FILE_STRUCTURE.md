# 📊 File Structure & Documentation

## 📁 Project Root: `d:\muhammad hanafi\pert12`

```
pert12/
├── 📄 server.js                    # Backend Express server dengan API endpoints
├── 📄 verify-db.js                 # Script verifikasi koneksi database
├── 📄 package.json                 # NPM dependencies (Express, PG, CORS, dotenv)
├── 📄 .env                         # Database configuration (pastikan sudah dikonfigurasi)
├── 📄 run.bat                      # Batch script untuk menjalankan aplikasi (Windows)
├── 📁 public/                      # Frontend static files
│   ├── 📄 index.html              # Dashboard & reporting UI
│   ├── 📄 styles.css              # Responsive CSS styling
│   └── 📄 app.js                  # Chart.js visualizations & API calls
├── 📄 README.md                    # Dokumentasi lengkap aplikasi
├── 📄 SETUP_INSTRUCTIONS.md        # Panduan setup step-by-step
├── 📄 QUICKSTART.txt               # Instruksi cepat untuk memulai
└── 📄 example-database.sql         # Contoh SQL untuk membuat database dari nol
```

## 📋 File Descriptions

### Backend Files

| File | Purpose | Details |
|------|---------|---------|
| **server.js** | Express backend | 3 API endpoints untuk dashboard, segmentasi, & musiman |
| **verify-db.js** | DB connection test | Verifikasi database & tabel sebelum run server |
| **package.json** | Dependencies | Express, pg, cors, dotenv |
| **.env** | Configuration | Database credentials - HARUS DIKONFIGURASI |

### Frontend Files

| File | Purpose | Details |
|------|---------|---------|
| **public/index.html** | Main UI | Dashboard, segmentasi, & analisis musiman |
| **public/styles.css** | Styling | Responsive design dengan gradient & animations |
| **public/app.js** | Client logic | Chart.js visualizations & API integration |

### Utility Files

| File | Purpose | Details |
|------|---------|---------|
| **run.bat** | Windows batch | Auto install & run server (click to run) |
| **verify-db.js** | Connection test | `node verify-db.js` to check DB |
| **example-database.sql** | Sample data | SQL untuk buat database dari nol |

### Documentation Files

| File | Purpose | Details |
|------|---------|---------|
| **README.md** | Full docs | Fitur, API, usage, troubleshooting |
| **SETUP_INSTRUCTIONS.md** | Setup guide | Step-by-step PostgreSQL & app setup |
| **QUICKSTART.txt** | Quick ref | Quick commands & configuration |

---

## 🚀 API Endpoints

### 1. Dashboard Summary
```
GET /api/dashboard-summary
```
Returns: Total customers, transactions, revenue, products, avg transaction

### 2. Customer Segmentation (RFM Analysis)
```
GET /api/segmentasi-pelanggan
```
Returns: Customer segments with RFM scores and recommendations

Segments:
- Champions 🏆
- Loyal Customers ⭐
- Potential Loyalists 📈
- At Risk ⚠️
- Cant Lose Them 💔

### 3. Seasonal Analysis
```
GET /api/analisis-musiman
```
Returns: Monthly trends, product patterns, seasonal insights

---

## 💾 Database Schema

### Required Tables

#### customers
```sql
customer_id (PK)
customer_name
customer_email
customer_phone
city
country
registration_date
```

#### transactions
```sql
transaction_id (PK)
customer_id (FK)
product_id (FK)
transaction_date
quantity
unit_price
total_amount
transaction_type
```

#### products
```sql
product_id (PK)
product_name
category
price
stock
description
```

---

## ⚙️ Configuration (.env)

```env
# Database Connection
DB_HOST=localhost        # PostgreSQL host
DB_PORT=5432             # PostgreSQL port
DB_NAME=dw_penjualan     # Database name
DB_USER=postgres         # Username
DB_PASSWORD=root         # Password

# Application
PORT=3000                # Express server port
```

**⚠️ PENTING**: Pastikan konfigurasi di `.env` sudah sesuai dengan setup PostgreSQL Anda

---

## 🎯 Step-by-Step Startup

### 1. Persiapan
```bash
# Buka terminal di folder pert12
# Pastikan PostgreSQL berjalan
# Pastikan database dw_penjualan sudah ada
```

### 2. Install Dependencies (First Time Only)
```bash
npm install
```

### 3. Verify Database
```bash
node verify-db.js
```

### 4. Run Server
```bash
npm start
```

atau gunakan batch script (Windows):
```bash
run.bat
```

### 5. Open Browser
```
http://localhost:3000
```

---

## 📊 Features in Detail

### Dashboard
- **KPI Cards**: 5 metrics utama
- **Overview Chart**: Doughnut chart untuk data distribution
- **Real-time**: Data fetched dari database

### Segmentasi Pelanggan
- **RFM Analysis**: Recency, Frequency, Monetary scoring
- **Segment Distribution**: Pie chart visualisasi
- **Monetary per Segment**: Bar chart comparison
- **Customer Table**: Filterable table dengan detail pelanggan
- **Recommendations**: Strategy untuk setiap segment

### Analisis Musiman
- **Monthly Trend**: Dual-axis chart (Revenue & Quantity)
- **Revenue by Month**: Bar chart trend
- **Quantity by Month**: Bar chart unit penjualan
- **Product Pattern**: Seasonal behavior per produk
- **Inventory Insights**: Rekomendasi stock management

---

## 🎨 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | HTML5 | Structure |
| | CSS3 | Responsive design |
| | JavaScript (Vanilla) | Interactivity |
| | Chart.js | Data visualization |
| **Backend** | Node.js | Runtime |
| | Express | Web framework |
| | pg (node-postgres) | Database driver |
| **Database** | PostgreSQL | Data storage |
| **DevOps** | npm | Package manager |

---

## 📌 Important Notes

1. **Database Must Exist**: Pastikan database `dw_penjualan` sudah dibuat
2. **Tables Required**: Minimal 3 tabel harus ada (customers, transactions, products)
3. **Data Import**: Gunakan `example-database.sql` jika belum ada data
4. **Credentials**: Sesuaikan `.env` dengan setup PostgreSQL Anda
5. **Port 3000**: Pastikan tidak tergunakan aplikasi lain

---

## 🔄 Development Workflow

### Making Changes

1. **Backend Changes**: Edit `server.js` → Restart server
2. **Frontend Changes**: Edit `public/app.js` or `public/styles.css` → Refresh browser
3. **Adding Endpoints**: Add route di `server.js` → Call dari `public/app.js`
4. **SQL Queries**: Edit query di `server.js` → Test dengan `verify-db.js`

### Testing

```bash
# Test DB connection
node verify-db.js

# Test API endpoint (gunakan curl atau Postman)
curl http://localhost:3000/api/dashboard-summary

# Check server logs
npm start
```

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Connection refused | PostgreSQL not running |
| Database not found | Create database first |
| Tables not found | Import SQL file |
| Port in use | Change PORT in .env |
| No data showing | Check database has data |
| Chart.js errors | Check browser console (F12) |

---

## 📚 Resources

- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Express.js**: https://expressjs.com/
- **Chart.js**: https://www.chartjs.org/
- **Node.js**: https://nodejs.org/docs/

---

## 📞 Support

Untuk bantuan lebih lanjut:
1. Baca dokumentasi di README.md
2. Lihat setup guide di SETUP_INSTRUCTIONS.md
3. Check troubleshooting section
4. Verifikasi database dengan verify-db.js

---

**Version**: 1.0.0
**Created**: 2024
**Last Updated**: 2024
