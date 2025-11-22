// =======================================================================
// DASHBOARD API — UNIVERSAL VERSION (Windows + Linux + Railway)
// =======================================================================

const express = require("express");
const router = express.Router();
const pool = require("./db");
const { getTopBuy } = require("./top_buy");

// =======================================================================
// HELPERS
// =======================================================================
function safeFloat(v) {
  if (v === null || v === undefined) return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

function toISO_WIB(txt) {
  if (!txt || typeof txt !== "string") return null;
  try {
    if (/^\d{4}-\d{2}-\d{2}/.test(txt)) {
      return txt.replace(" ", "T") + "+07:00";
    }
    return null;
  } catch {
    return null;
  }
}

// =======================================================================
// 1️⃣ DASHBOARD OVERVIEW
// =======================================================================

router.get("/dashboard/overview", async (req, res) => {
  try {
    const q = await pool.query(`
      SELECT mata_uang, beli, jual, tanggal_update, waktu_scrape
      FROM kurs_erate
      ORDER BY mata_uang ASC, waktu_scrape DESC
    `);

    if (!q.rows.length) {
      return res.json({ error: "Data kurs kosong." });
    }

    const rows = q.rows.map((r) => ({
      mata_uang: r.mata_uang,
      beli: safeFloat(r.beli),
      jual: safeFloat(r.jual),
      tanggal_update: r.tanggal_update,
      waktu_scrape: r.waktu_scrape,
      waktu_scrape_iso: toISO_WIB(r.waktu_scrape),
    }));

    const grouped = {};
    for (const r of rows) {
      if (!grouped[r.mata_uang]) grouped[r.mata_uang] = [];
      grouped[r.mata_uang].push(r);
    }

    const heatmap = [];
    const analysis = [];

    for (const code of Object.keys(grouped)) {
      const list = grouped[code].slice(0, 30);
      const prices = list.map((x) => safeFloat(x.beli)).filter((x) => x !== null);

      if (prices.length < 5) continue;

      const latest = prices[0];
      const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
      const pct = ((latest - avg) / avg) * 100;

      let signal = "NEUTRAL";
      if (pct <= -0.5) signal = "STRONG_BUY";
      else if (pct <= -0.15) signal = "BUY";
      else if (pct >= 0.5) signal = "STRONG_SELL";
      else if (pct >= 0.15) signal = "SELL";

      const item = {
        mata_uang: code,
        latest,
        avg,
        changePct: pct,
        signal,
        reason: `Harga ${code} ${pct <= 0 ? "lebih murah" : "lebih mahal"} dari rata-rata.`,
      };

      heatmap.push(item);
      analysis.push(item);
    }

    const sorted = [...analysis].sort((a, b) => b.changePct - a.changePct);

    const summary = {
      total: analysis.length,
      strongBuy: analysis.filter((x) => x.signal === "STRONG_BUY").length,
      buy: analysis.filter((x) => x.signal === "BUY").length,
      neutral: analysis.filter((x) => x.signal === "NEUTRAL").length,
      sell: analysis.filter((x) => x.signal === "SELL").length,
      strongSell: analysis.filter((x) => x.signal === "STRONG_SELL").length,
      mostOversold: sorted[sorted.length - 1] || null,
      mostOverbought: sorted[0] || null,
    };

    const topMovers = {
      gainers: sorted.slice(0, 5),
      losers: sorted.slice(-5),
    };

    const spotlight = analysis.length ? sorted[sorted.length - 1] : null;

    const forecast = sorted.slice(0, 10).map((x) => ({
      mata_uang: x.mata_uang,
      changePct: x.changePct,
      trend:
        x.changePct <= -0.5
          ? "UP"
          : x.changePct >= 0.5
            ? "DOWN"
            : "SIDEWAYS",
      view:
        x.changePct <= -0.5
          ? "Potensi pullback naik"
          : x.changePct >= 0.5
            ? "Risiko koreksi"
            : "Sideways",
    }));

    return res.json({
      heatmap,
      summary,
      topMovers,
      spotlight,
      forecast,
    });

  } catch (err) {
    console.error("🔥 DASHBOARD API ERROR:", err.message);
    return res.json({ error: "Dashboard error: " + err.message });
  }
});

// =======================================================================
// 2️⃣ TOP BUY (UNTUK Top 5 Buy + Top 8 Buy)
// =======================================================================

router.get("/top-buy", async (req, res) => {
  try {
    const data = await getTopBuy();
    res.json(data);
  } catch (err) {
    console.error("TOP BUY ERROR:", err);
    res.json([]);
  }
});

// =======================================================================
// EXPORT ROUTER
// =======================================================================
module.exports = router;
