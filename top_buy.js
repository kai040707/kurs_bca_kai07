// ============================================================
// TOP BUY MODULE — Versi PRO (10H, 20H, 30H, 3D, 6D, SCORE)
// ============================================================

const pool = require("./db");

// Hitung posisi: seberapa dekat harga sekarang dengan low
// semakin kecil → semakin murah → bagus untuk BUY
function hitungPosisi(hargaNow, low) {
  const now = Number(hargaNow);
  const lv  = Number(low);

  if (!Number.isFinite(now) || !Number.isFinite(lv) || now <= 0 || lv <= 0) {
    return null;
  }

  // selisih terhadap low dalam persen (misal 12% → 12.00)
  const pct = ((now - lv) / lv) * 100;
  return Number(pct.toFixed(2));
}


async function getTopBuy() {
  // 1️⃣ Ambil semua data sampai 6 hari ke belakang + harga terbaru
  const sql = `
    WITH base AS (
      SELECT
        mata_uang,
        beli,
        waktu_scrape,
        ROW_NUMBER() OVER (
          PARTITION BY mata_uang
          ORDER BY waktu_scrape DESC
        ) AS rn
      FROM kurs_erate
      WHERE waktu_scrape >= NOW() - INTERVAL '6 days'
    )
    SELECT
      b.mata_uang AS code,

      -- harga terbaru
      MAX(CASE WHEN b.rn = 1 THEN b.beli END)              AS price_now,

      -- low multi range
      MIN(b.beli) FILTER (
        WHERE b.waktu_scrape >= NOW() - INTERVAL '10 hours'
      ) AS low_10h,

      MIN(b.beli) FILTER (
        WHERE b.waktu_scrape >= NOW() - INTERVAL '20 hours'
      ) AS low_20h,

      MIN(b.beli) FILTER (
        WHERE b.waktu_scrape >= NOW() - INTERVAL '30 hours'
      ) AS low_30h,

      MIN(b.beli) FILTER (
        WHERE b.waktu_scrape >= NOW() - INTERVAL '3 days'
      ) AS low_3d,

      MIN(b.beli) FILTER (
        WHERE b.waktu_scrape >= NOW() - INTERVAL '6 days'
      ) AS low_6d

    FROM base b
    GROUP BY b.mata_uang
    ORDER BY b.mata_uang ASC;
  `;

  const rows = (await pool.query(sql)).rows;

  const result = [];

  for (const r of rows) {
    const now  = Number(r.price_now);
    if (!Number.isFinite(now)) continue; // safety

    const pos10 = hitungPosisi(now, r.low_10h);
    const pos20 = hitungPosisi(now, r.low_20h);
    const pos30 = hitungPosisi(now, r.low_30h);
    const pos3d = hitungPosisi(now, r.low_3d);
    const pos6d = hitungPosisi(now, r.low_6d);

    // hitung score hanya dari nilai yang tidak null
    const arrPos = [pos10, pos20, pos30, pos3d, pos6d].filter(
      (v) => v !== null
    );

    if (!arrPos.length) continue;

    const sum = arrPos.reduce((a, b) => a + b, 0);
    const score = Number((sum / arrPos.length).toFixed(2));

    result.push({
      code: r.code,
      priceNow: now,   // Harga Sekarang
      h10: pos10,      // posisi 10 jam
      h20: pos20,      // posisi 20 jam
      h30: pos30,      // posisi 30 jam
      d3: pos3d,       // posisi 3 hari
      d6: pos6d,       // posisi 6 hari
      score
    });
  }

  // 2️⃣ Urutkan dari score paling kecil (paling murah)
  result.sort((a, b) => {
    const sa = Number.isFinite(a.score) ? a.score : 999;
    const sb = Number.isFinite(b.score) ? b.score : 999;
    return sa - sb;
  });

  // ❗ TIDAK di-slice → biarkan semua mata uang tampil (bisa 18)
  return result;
}

module.exports = { getTopBuy };
