// =======================================================================
// server.js — PUBLIC VERSION (All HTML inside /public)
// =======================================================================

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const db = require("./db");

// =======================================================================
// 1️⃣ MIDDLEWARE
// =======================================================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =======================================================================
// 2️⃣ STATIC FILES — ALL FILES SERVED FROM /public
// =======================================================================
app.use(express.static(path.join(__dirname, "public")));

// =======================================================================
// 3️⃣ ROUTING: HTML PAGES FROM /public
// =======================================================================
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

app.get("/analysis", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "analysis.html"));
});

// =======================================================================
// 4️⃣ API MODULES
// =======================================================================
try {
    app.use("/", require("./dashboard_api"));
} catch (err) {
    console.error("❌ Gagal load dashboard_api.js:", err.message);
}

try {
    app.use("/", require("./analysis_web"));
} catch (err) {
    console.error("❌ Gagal load analysis_web.js:", err.message);
}

try {
    app.use("/", require("./top_buy_indicator_api"));
} catch (err) {
    console.error("❌ Gagal load top_buy_indicator_api.js:", err.message);
}

try {
    app.use("/", require("./alerts_api"));
} catch (err) {
    console.error("❌ Gagal load alerts_api.js:", err.message);
}

// =======================================================================
// 5️⃣ SCHEDULER (SCRAPER + ALERTS)
// =======================================================================
try {
    const scheduler = require("./scheduler");
    if (typeof scheduler.startScheduler === "function") {
        console.log("⏳ Menyalakan scheduler...");
        scheduler.startScheduler();
    }
} catch (err) {
    console.error("❌ Gagal load scheduler.js:", err.message);
}

const { checkUserAlerts } = require("./user_alerts");
const { checkPriceAlerts } = require("./price_alerts");

// Jalankan alert setiap 1 menit
setInterval(() => {
    checkUserAlerts();
    checkPriceAlerts();
}, 60000);

// =======================================================================
// 6️⃣ PORT
// =======================================================================
let port = Number(process.env.PORT);
if (!port || isNaN(port) || port <= 0) {
    console.warn("⚠ PORT tidak valid, fallback ke 8080.");
    port = 8080;
}

app.listen(port, () => {
    console.log(`🚀 Server berjalan di http://localhost:${port}`);
});
