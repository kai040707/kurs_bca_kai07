// telegram_notify.js — FIXED
require("dotenv").config();
const fetch = require("node-fetch");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;

async function sendTelegram(chatId, msg) {
  if (!TOKEN) {
    console.log("⚠ TOKEN tidak ada di .env");
    return;
  }

  await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,   // ✅ MENGIRIM KE USER YANG BENAR
      text: msg,
      parse_mode: "Markdown"
    })
  })
  .then(() => console.log("📨 Telegram terkirim ke", chatId))
  .catch(err => console.error("❌ Telegram error:", err.message));
}

module.exports = { sendTelegram };
