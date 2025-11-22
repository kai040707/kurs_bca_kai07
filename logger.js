// =====================================================
// logger.js — UNIVERSAL (Windows + Linux + Railway)
// =====================================================

const fs = require("fs");
const path = require("path");

function logToFile(filename, message) {
  let logDir;

  // =====================================================
  // 1️⃣ SAFE PATH DETECTION
  // Jika Railway tidak bisa menulis ke /public/logs ->
  // fallback otomatis ke /logs di root project
  // =====================================================
  const primaryPath = path.join(__dirname, "public", "logs");
  const fallbackPath = path.join(__dirname, "logs");

  try {
    // Coba gunakan public/logs
    if (!fs.existsSync(primaryPath)) {
      fs.mkdirSync(primaryPath, { recursive: true });
    }
    logDir = primaryPath;
  } catch (err) {
    // Jika gagal (Railway/VPS Linux Read-only)
    console.warn("⚠ Tidak bisa tulis ke /public/logs, fallback ke /logs");
    if (!fs.existsSync(fallbackPath)) {
      fs.mkdirSync(fallbackPath, { recursive: true });
    }
    logDir = fallbackPath;
  }

  // =====================================================
  // 2️⃣ FILE PATH UNIVERSAL
  // =====================================================
  const filePath = path.join(logDir, filename);

  // =====================================================
  // 3️⃣ TIMESTAMP UNIVERSAL (AMAN WINDOWS + LINUX)
  // =====================================================
  const now = new Date();
  const timestamp = now.toISOString().replace("T", " ").split(".")[0];

  const line = `[${timestamp}] ${message}\n`;

  // =====================================================
  // 4️⃣ SAFE APPEND
  // =====================================================
  try {
    fs.appendFileSync(filePath, line);
  } catch (err) {
    console.error("❌ Gagal menulis log:", err.message);
  }
}

module.exports = logToFile;
