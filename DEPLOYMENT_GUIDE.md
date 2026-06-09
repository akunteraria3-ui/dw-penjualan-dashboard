# 🚀 Panduan Deployment ke Internet (Gratis)

## ✅ Status Saat Ini
- ✓ Git repository sudah siap
- ✓ Kode sudah di-commit

## 📋 Langkah-Langkah Deployment

### Step 1: Buat GitHub Repository

1. Buka https://github.com/new
2. Buat repository baru dengan nama: `dw-penjualan-dashboard`
3. **Jangan** inisialisasi dengan README (karena sudah ada)
4. Copy GitHub repository URL (format: `https://github.com/USERNAME/dw-penjualan-dashboard.git`)

### Step 2: Push ke GitHub

```bash
cd "d:\muhammad hanafi\pert12"
git remote add origin https://github.com/USERNAME/dw-penjualan-dashboard.git
git branch -M main
git push -u origin main
```

Ganti `USERNAME` dengan GitHub username Anda.

### Step 3: Deploy Backend ke Render.com

1. Buka https://render.com
2. Klik "New +" → "Web Service"
3. Pilih "Connect a repository" → Hubungkan dengan GitHub
4. Pilih repository `dw-penjualan-dashboard`
5. Isi konfigurasi:
   - **Name**: `dw-penjualan-api`
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free

6. Klik "Create Web Service"
7. **Tunggu sampai deployment selesai** (±5 menit)

### Step 4: Setup PostgreSQL di Render

1. Di Render dashboard, klik "New +" → "PostgreSQL"
2. Isi:
   - **Name**: `dw-penjualan-db`
   - **Database**: `dw_penjualan`
   - **User**: Sesuai keinginan (misal: `postgres`)
   - **Plan**: Free
3. Klik "Create Database"
4. **Copy connection string** (Internal Database URL)

### Step 5: Konfigurasi Environment Variables

1. Di Render, buka Web Service yang sudah dibuat
2. Pergi ke "Environment"
3. Tambahkan variabel:

```
DB_HOST=<host dari PostgreSQL>
DB_PORT=5432
DB_NAME=dw_penjualan
DB_USER=<username database>
DB_PASSWORD=<password database>
NODE_ENV=production
```

4. Klik "Save"
5. Service akan **auto-redeploy**

### Step 6: Import Data ke PostgreSQL

Setelah PostgreSQL siap, Anda perlu import data. Render menyediakan query editor:

1. Di PostgreSQL instance, klik "Query"
2. Jalankan SQL untuk membuat schema dan import data
3. Atau gunakan Render's Data Import feature

### Step 7: Test Backend

Buka URL backend Render (misal: `https://dw-penjualan-api.onrender.com`) dan test:

```
https://dw-penjualan-api.onrender.com/api/dashboard-summary
```

Jika return JSON, backend sudah berjalan! ✓

### Step 8: Update Frontend API URL

Edit file `public/app.js` untuk menggunakan backend URL yang sudah di-deploy:

Cari baris yang punya `fetch('/api/...` dan ubah menjadi:

```javascript
const API_BASE = 'https://dw-penjualan-api.onrender.com';

// Lalu gunakan:
fetch(`${API_BASE}/api/dashboard-summary`)
fetch(`${API_BASE}/api/segmentasi-pelanggan`)
fetch(`${API_BASE}/api/analisis-musiman`)
```

Commit dan push perubahan ke GitHub.

### Step 9: Deploy Frontend

Di Render, buat **Static Site** untuk frontend:

1. Klik "New +" → "Static Site"
2. Connect repository yang sama
3. Isi:
   - **Name**: `dw-penjualan-dashboard`
   - **Build Command**: (kosongkan atau `echo "No build needed"`)
   - **Publish Directory**: `public`
4. Klik "Create Static Site"

Tunggu deployment selesai.

### ✅ Done!

Aplikasi Anda sekarang online di:
- 🌐 **Frontend**: https://dw-penjualan-dashboard.onrender.com
- 🔌 **Backend API**: https://dw-penjualan-api.onrender.com

---

## 🔗 Link Penting

- GitHub: https://github.com
- Render: https://render.com
- PostgreSQL Docs: https://www.postgresql.org/docs/

## ⚠️ Catatan

- **Free tier Render**: 
  - Web Service tidur setelah 15 menit inaktif
  - Bisa di-upgrade ke bayar jika dibutuhkan
  
- **Database**: Data persisten, gratis dengan batasan storage 256MB

- **Custom Domain**: Bisa ditambahkan di Render (berbayar) atau gunakan domain gratis dari Freenom
