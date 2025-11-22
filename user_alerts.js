// =============================================================
// user_alerts.js — Sistem Alert User dengan Interval Dinamis
// =============================================================

const db = require("./db");
const { sendTelegramMessage } = require("./telegram_notify");

// ----------------------------------------------
// Ambil semua alert user dari PostgreSQL
// ----------------------------------------------
async function getUserAlerts() {
  const res = await db.query("SELECT * FROM user_alerts ORDER BY id ASC");
  return res.rows;
}

// ----------------------------------------------
// Simpan alert baru ke PostgreSQL
// Dipanggil dari /alerts/create
// ----------------------------------------------
async function addUserAlert({ mata_uang, buy, sell, chat_id, interval_minutes }) {
  const res = await db.query(
    `INSERT INTO user_alerts (mata_uang, buy, sell, chat_id, interval_minutes, last_trigger)
     VALUES ($1, $2, $3, $4, $5, NULL)
     RETURNING *`,
    [mata_uang, buy || null, sell || null, chat_id, interval_minutes]
  );

  return res.rows[0];
}

// =============================================================
// LOGIKA ALERT DINAMIS
// =============================================================
// Scheduler memanggil checkUserAlerts() setiap 1 menit,
// tapi ALERT dikirim tergantung interval user & last_trigger
// =============================================================
async function checkUserAlerts() {
  const alerts = await getUserAlerts();
  if (!alerts.length) return;

  for (const alert of alerts) {
    const {
      id,
      mata_uang,
      buy,
      sell,
      chat_id,
      interval_minutes,
      last_trigger,
    } = alert;

    // 1️⃣ Ambil harga terbaru
    const q = await db.query(
      `SELECT beli, jual 
       FROM kurs_erate 
       WHERE mata_uang=$1 
       ORDER BY waktu_scrape DESC 
       LIMIT 1`,
      [mata_uang]
    );

    if (!q.rows.length) continue;

    const { beli, jual } = q.rows[0];
    const now = new Date();

    // 2️⃣ Jika belum pernah trigger, kirim sekarang
    if (!last_trigger) {
      await processAlert(
        id,
        mata_uang,
        buy,
        sell,
        chat_id,
        beli,
        jual
      );
      continue;
    }

    // 3️⃣ Hitung selisih waktu
    const diffMs = now - new Date(last_trigger);
    const diffMins = diffMs / 1000 / 60;

    if (diffMins < interval_minutes) {
      console.log(
        `⏳ Skip alert ID ${id}: baru ${diffMins.toFixed(
          1
        )} menit (harus ${interval_minutes} menit)`
      );
      continue;
    }

    // 4️⃣ Sudah mencapai interval → kirim alert
    await processAlert(
      id,
      mata_uang,
      buy,
      sell,
      chat_id,
      beli,
      jual
    );
  }
}

// =============================================================
// FUNGSI KIRIM ALERT
// =============================================================
async function processAlert(id, mata_uang, buy, sell, chat_id, beli, jual) {
  let messages = [];

  // BUY ALERT
  if (buy && beli <= buy) {
    messages.push(
      `🟢 *BUY ALERT* ${mata_uang}\nHarga: Rp ${beli}\nTarget: Rp ${buy}`
    );
  }

  // SELL ALERT
  if (sell && jual >= sell) {
    messages.push(
      `🔴 *SELL ALERT* ${mata_uang}\nHarga: Rp ${jual}\nTarget: Rp ${sell}`
    );
  }

  if (messages.length === 0) return; // tidak ada kondisi terpenuhi

  // Kirim semua pesan
  for (let msg of messages) {
    await sendTelegramMessage(chat_id, msg);
  }

  // Update last_trigger ke waktu sekarang
  await db.query(`UPDATE user_alerts SET last_trigger=NOW() WHERE id=$1`, [id]);

  console.log(`📨 Alert terkirim untuk ${mata_uang}, id=${id}`);
}

// =============================================================
module.exports = {
  addUserAlert,
  checkUserAlerts,
};
