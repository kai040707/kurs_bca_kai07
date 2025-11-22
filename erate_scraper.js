// ======================================================================
// ERATE SCRAPER UNIVERSAL VERSION (WINDOWS + LINUX + RAILWAY)
// ======================================================================

process.env.TZ = "Asia/Jakarta";

const axios = require("axios");
const cheerio = require("cheerio");
const pool = require("./db");
const log = require("./logger");

// ======================================================================
// SETTINGS — Universal
// ======================================================================
const URL = "https://www.bca.co.id/id/informasi/kurs";

// Timeout dan retry anti error jaringan (Linux/Railway sangat butuh)
const axiosClient = axios.create({
  timeout: 15000,
});

// Helper retry universal
async function axiosGetSafe(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await axiosClient.get(url);
    } catch (err) {
      if (i === retries - 1) throw err;
      console.warn(`⚠ Axios retry ${i + 1}/${retries}...`);
    }
  }
}

// ======================================================================
// 1. Ambil Tanggal Update (simpanan TEXT saja)
// ======================================================================
function extractTanggalUpdate(raw) {
  if (!raw) return "";
  return raw.trim();
}

// ======================================================================
// 2. Waktu Scrape → TIMESTAMP universal aman untuk PostgreSQL
// ======================================================================
function waktuScrapeTimestamp() {
  const now = new Date();

  // Format ISO universal aman Windows + Linux
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mi = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

// ======================================================================
// 3. SCRAPER UTAMA — UNIVERSAL VERSION
// ======================================================================
async function scrapePostgres() {
  console.log("📡 Mulai scraping PostgreSQL (Universal Mode)...");
  log("scraper.log", "📡 Mulai scraping PostgreSQL (Universal Mode)...");

  try {
    // Fetch halaman
    const response = await axiosGetSafe(URL);
    const html = response.data;
    const $ = cheerio.load(html);

    let eRateTable = null;
    let eRateTime = "";

    // ======================================================================
    // CARI TABEL e-Rate OTOMATIS (anti struktur berubah)
    // ======================================================================
    $("table").each((_, el) => {
      const text = $(el).text();
      if (/e-Rate/i.test(text) || /E-Rate/i.test(text)) {
        eRateTable = $(el);

        // Cari tanggal update
        const parent = $(el).parent().text();
        const match = parent.match(
          /([0-9]{1,2}\s\w+\s[0-9]{4}\s*\/\s*[0-9:.]+\s*WIB)/i
        );

        if (match) eRateTime = extractTanggalUpdate(match[1]);
      }
    });

    if (!eRateTable) throw new Error("Tabel e-Rate tidak ditemukan!");
    if (!eRateTime) throw new Error("Tanggal e-Rate tidak ditemukan!");

    // ======================================================================
    // PARSE TABEL
    // ======================================================================
    const rows = [];

    eRateTable.find("tbody tr").each((_, tr) => {
      const tds = $(tr).find("td");

      const mata_uang_raw = $(tds[0]).text().trim();
      if (!mata_uang_raw) return;

      const mata_uang = mata_uang_raw.replace(/\s+/g, "");
      const beli = parseFloat($(tds[1]).text().trim().replace(/\./g, "").replace(",", "."));
      const jual = parseFloat($(tds[2]).text().trim().replace(/\./g, "").replace(",", "."));

      if (mata_uang && !isNaN(beli) && !isNaN(jual)) {
        rows.push({ mata_uang, beli, jual });
      }
    });

    if (rows.length === 0) throw new Error("Tidak ada data kurs yang bisa diparse.");

    const waktuScrape = waktuScrapeTimestamp();

    // ======================================================================
    // INSERT KE POSTGRESQL — universal safe
    // ======================================================================
    const client = await pool.connect();
    await client.query("BEGIN");

    for (const r of rows) {
      // Anti duplikasi
      const cek = await client.query(
        `
        SELECT id FROM kurs_erate
        WHERE mata_uang = $1 AND tanggal_update = $2
        LIMIT 1
        `,
        [r.mata_uang, eRateTime]
      );

      if (cek.rows.length > 0) {
        console.log(`⚠ Skip duplikat: ${r.mata_uang} @ ${eRateTime}`);
        continue;
      }

      await client.query(
        `
        INSERT INTO kurs_erate (mata_uang, beli, jual, tanggal_update, waktu_scrape)
        VALUES ($1, $2, $3, $4, $5)
        `,
        [r.mata_uang, r.beli, r.jual, eRateTime, waktuScrape]
      );
    }

    await client.query("COMMIT");
    client.release();

    console.log("💾 INSERT PostgreSQL OK (Universal Mode)");
    log("scraper.log", "💾 INSERT PostgreSQL OK (Universal Mode)");

  } catch (err) {
    console.error("❌ SCRAPER ERROR:", err.message);
    log("error.log", "❌ SCRAPER ERROR: " + err.message);
  }
}

// ======================================================================
// Auto-run jika file dipanggil langsung
// ======================================================================
if (require.main === module) {
  scrapePostgres();
}

module.exports = { scrapePostgres };
