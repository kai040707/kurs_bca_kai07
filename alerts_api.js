// alerts_api.js — route untuk simpan alert user (versi lama + baru)

const router = require("express").Router();
const fs = require("fs");
const path = require("path");

// 📁 Masih dipakai oleh route lama (kalau suatu saat butuh)
const DATA_FILE = path.join(__dirname, "user_alerts_store.json");

// 🚀 Pakai sistem baru yang sudah terhubung ke scheduler
const { addUserAlert } = require("./user_alerts");

// =====================================================
// 1️⃣ ROUTE LAMA (TETAP DIPERTAHANKAN)
//    POST /api/alerts  → format lama { mata_uang, direction, target, chat_id }
// =====================================================
router.post("/api/alerts", (req, res) => {
  const { mata_uang, direction, target, chat_id } = req.body;

  if (!mata_uang || !direction || !target || !chat_id) {
    return res.json({ error: "Field tidak lengkap" });
  }

  const alerts = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  alerts.push({ mata_uang, direction, target, chat_id });

  fs.writeFileSync(DATA_FILE, JSON.stringify(alerts, null, 2));

  res.json({ success: true, message: "Alert berhasil ditambahkan!" });
});

// =====================================================
// 2️⃣ ROUTE BARU (YANG DIPAKAI DASHBOARD)
//    POST /alerts/create
//    Body dari dashboard:
//    { mata_uang, buy, sell, chat_id, intervalMinutes? }
// =====================================================
router.post("/alerts/create", async (req, res) => {
  try {
    const { mata_uang, buy, sell, chat_id, intervalMinutes } = req.body || {};

    // Validasi minimal: harus ada mata uang, chat_id,
    // dan minimal salah satu dari buy / sell
    if (!mata_uang || !chat_id || (!buy && !sell)) {
      return res
        .status(400)
        .json({ success: false, error: "Field tidak lengkap" });
    }

    const createdAlerts = [];

    // Default interval (kalau nanti kamu kirim intervalMinutes dari dashboard)
    const interval = Number(intervalMinutes) || 10; // untuk future use

    // Jika user isi target BUY → buat alert BUY_BELOW
    if (buy) {
      const a = await addUserAlert({
        mata_uang,
        direction: "BUY_BELOW",
        target: buy,
        chat_id,
        intervalMinutes: interval, // boleh diabaikan sementara oleh user_alerts.js
      });
      createdAlerts.push(a);
    }

    // Jika user isi target SELL → buat alert SELL_ABOVE
    if (sell) {
      const a = await addUserAlert({
        mata_uang,
        direction: "SELL_ABOVE",
        target: sell,
        chat_id,
        intervalMinutes: interval,
      });
      createdAlerts.push(a);
    }

    return res.json({
      success: true,
      message: "Alert berhasil disimpan!",
      total: createdAlerts.length,
      alerts: createdAlerts,
    });
  } catch (err) {
    console.error("❌ Error di /alerts/create:", err);
    return res.status(500).json({
      success: false,
      error: "Server error saat menyimpan alert: " + err.message,
    });
  }
});

module.exports = router;
