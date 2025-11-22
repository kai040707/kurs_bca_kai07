# 💱 BCA e-Rate Tracker v0.05 by Kai

Sistem pemantauan kurs valuta asing Bank BCA secara otomatis.
Mendukung pengambilan data berkala, penyimpanan database SQLite,
analisis tren, visualisasi grafik, dan indikator teknikal seperti RSI.

---

## 🧩 Fitur Utama
1. **Scraper otomatis (`erate_scraper.js`)**
   - Mengambil data kurs *e-Rate* dari situs resmi BCA.
   - Menyimpan hasil ke `kurs_erate.db` dengan `INSERT OR IGNORE`.
   - Memastikan tidak ada duplikasi berdasarkan `(mata_uang, tanggal_update)`.

2. **Scheduler (`scheduler.js`)**
   - Menjalankan scraper pertama kali saat startup.
   - Menjadwalkan update otomatis setiap 10 menit.
   - Menyimpan aktivitas ke `logs/scheduler.log`.

3. **Web Server (`analysis_web.js`)**
   - Berbasis **Express.js** dengan API endpoint:
     - `/currencies` – daftar semua mata uang.
     - `/today?code=USD` – 20 pergerakan kurs terakhir per mata uang.
     - `/recent/USD` – 20 kurs terakhir.
     - `/analyze/USD` – analisis 1–7 hari (min/max/avg + rekomendasi).
     - `/rank/USD` – peringkat top-5 terendah & tertinggi (3 & 7 hari).
     - `/trend/USD` – grafik tren 30 hari.
     - `/rsi/USD` – indikator RSI 14-periode (Beli & Jual).
   - Log aktivitas disimpan di `logs/webserver.log`.

4. **Frontend Web (`public/`)**
   - `index.html` → tampilan utama dashboard.
   - `script.js` → interaksi API & chart.
   - `style.css` → desain halaman.
   - Komponen tambahan:
     - Tabel kurs.
     - Grafik tren 30 hari.
     - **RSI Chart (baru)** menampilkan sinyal BUY/SELL.

---

## 🧮 Indikator RSI
- RSI dihitung dari 14 data terakhir.
- Menampilkan dua garis:
  - RSI (Beli) dan RSI (Jual).
- Garis referensi:
  - 70 (overbought → potensi SELL)
  - 30 (oversold → potensi BUY)
- Contoh:
