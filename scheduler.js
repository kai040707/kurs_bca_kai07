// =========================================================
// scheduler.js — UNIVERSAL VERSION (Windows + Linux + Railway)
// =========================================================

const cron = require("node-cron");
const { scrapePostgres } = require("./erate_scraper");
const log = require("./logger");
const { checkPriceAlerts } = require("./price_alerts");
const { checkUserAlerts } = require("./user_alerts");   // <-- ALERT CUSTOM USER

// Cegah scheduler jalan 2x di Railway
let schedulerAlreadyStarted = false;

function startScheduler() {
  if (schedulerAlreadyStarted) {
    console.log("⚠ Scheduler sudah berjalan, skip start ulang...");
    return;
  }
  schedulerAlreadyStarted = true;

  log("scheduler.log", "⏳ Scheduler dimulai (universal mode)...");
  console.log("⏳ Scheduler dimulai (universal mode)...");

  // =========================================================
  // ▶️ 1. RUN SCRAPER SEKALI SAAT SERVER START
  // =========================================================
  (async () => {
    try {
      log("scheduler.log", "🚀 Scrape pertama saat server start...");
      console.log("🚀 Scrape pertama saat server start...");
      await scrapePostgres();
    } catch (err) {
      log("scheduler.log", `❌ ERROR pertama: ${err.message}`);
      console.error("❌ ERROR scrape start:", err);
    }
  })();

  // =========================================================
  // ▶️ 2. CRON JOB: SETIAP 10 MENIT (SCRAPE + ALERT CHECK)
  // =========================================================
  try {
    cron.schedule(
      "*/10 * * * *",   // setiap 10 menit
      async () => {
        try {
          log("scheduler.log", "⏳ Cron: menjalankan scraper...");
          console.log("⏳ Cron: menjalankan scraper...");

          await scrapePostgres();       // scrape data BCA
          await checkPriceAlerts();     // alert otomatis sistem
          await checkUserAlerts();      // alert custom user (dengan interval)

        } catch (err) {
          log("scheduler.log", `❌ Cron error: ${err.message}`);
          console.error("❌ Cron scrape error:", err);
        }
      },
      {
        timezone: "Asia/Jakarta",
      }
    );
  } catch (err) {
    log("scheduler.log", `❌ Cron schedule error: ${err.message}`);
    console.error("❌ Cron schedule error:", err);
  }

  log("scheduler.log", "✅ Scheduler aktif setiap 10 menit");
  console.log("✅ Scheduler aktif setiap 10 menit");
}

module.exports = { startScheduler };
