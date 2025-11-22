require("dotenv").config();
const fetch = require("node-fetch");

async function test() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  const message = "🚀 Bot Telegram kamu sudah aktif!";

  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: message
    })
  });

  const data = await res.json();
  console.log(data);
}

test();
