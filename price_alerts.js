// price_alerts.js
const pool = require("./db");
const { calcTradeLevels } = require("./trade_levels");
const { sendTelegram } = require("./telegram_notify");

async function checkPriceAlerts() {
  // Ambil harga terbaru + low30 & high30
  const q = await pool.query(`
    WITH latest AS (
      SELECT
        mata_uang,
        jual,
        ROW_NUMBER() OVER (PARTITION BY mata_uang ORDER BY waktu_scrape DESC) AS rn
      FROM kurs_erate
    ),
    range30 AS (
      SELECT mata_uang, MIN(jual) AS low30, MAX(jual) AS high30
      FROM kurs_erate
      WHERE waktu_scrape >= NOW() - INTERVAL '30 days'
      GROUP BY mata_uang
    )
    SELECT
      l.mata_uang,
      l.jual AS harga_now,
      r.low30,
      r.high30
    FROM latest l
    JOIN range30 r ON l.mata_uang = r.mata_uang
    WHERE l.rn = 1;
  `);

  for (const row of q.rows) {
    const { mata_uang, harga_now, low30, high30 } = row;
    const levels = calcTradeLevels(low30, high30);
    if (!levels) continue;

    // BUY
    if (harga_now <= levels.targetBuy) {
      await sendTelegram(
        `🟢 *BUY ZONE* ${mata_uang}\n` +
        `Harga: Rp ${harga_now.toLocaleString("id-ID")}\n` +
        `Target Beli: Rp ${levels.targetBuy.toLocaleString("id-ID")}`
      );
    }

    // SELL
    if (harga_now >= levels.targetSell) {
      await sendTelegram(
        `🔴 *SELL ZONE* ${mata_uang}\n` +
        `Harga: Rp ${harga_now.toLocaleString("id-ID")}\n` +
        `Target Jual: Rp ${levels.targetSell.toLocaleString("id-ID")}`
      );
    }
  }
}

module.exports = { checkPriceAlerts };
