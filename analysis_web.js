// =====================================================================
// analysis_web.js — UNIVERSAL LINUX + WINDOWS + RAILWAY
// Clean, Optimized, No OS-Dependent Code
// =====================================================================

const express = require("express");
const router = express.Router();
const pool = require("./db");
const log = require("./logger");

// === Import semua modul indikator ===
const calculateRSI = require("./modules/rsi");
const calculateMACD = require("./modules/macd");
const { calculateEMA, calculateSMA, analyzeTrend } = require("./modules/ema_sma");
const { calculateBollingerBands, interpretBollinger } = require("./modules/bollinger");
const { calculateSupportResistance, interpretSR } = require("./modules/support_resistance");
const { calculateTSI, interpretTSI } = require("./modules/tsi");
const { detectCandlestickPattern } = require("./modules/candlestick");
const { calculateADX } = require("./modules/adx");
const { calculateOBV } = require("./modules/obv");
const { calculateATR } = require("./modules/atr");
const { calculateFibonacci } = require("./modules/fibonacci");
const { calculateStochastic } = require("./modules/stochastic");
const { calculateIchimoku } = require("./modules/ichimoku");
const { calculateMFI } = require("./modules/mfi");
const { calculateParabolicSAR } = require("./modules/parabolic_sar");
const { calculatePivotPoints } = require("./modules/pivot_points");

// =========================== Helper ===========================
function num(v) {
  return parseFloat(v) || 0;
}

// === FORMAT WIB UNIVERSAL (Linux/Windows/Railway)
function toWIB(ts) {
  if (!ts) return "-";
  const date = new Date(ts);
  try {
    return date.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (_) {
    return date.toISOString();
  }
}

// =====================================================================
// 1️⃣ List mata uang
// =====================================================================
router.get("/currencies", async (req, res) => {
  try {
    const q = `
      SELECT DISTINCT mata_uang 
      FROM kurs_erate 
      ORDER BY mata_uang ASC
    `;
    const result = await pool.query(q);
    res.json(result.rows.map((r) => r.mata_uang));
  } catch (err) {
    log("error.log", "Currencies error: " + err);
    res.json({ error: err.message });
  }
});

// =====================================================================
// 2️⃣ Data 20 perubahan terakhir
// =====================================================================
router.get("/today", async (req, res) => {
  const mataUang = (req.query.code || "").toUpperCase();
  if (!mataUang) return res.json({ error: "Mata uang belum ditentukan." });

  try {
    const q = `
      SELECT mata_uang, tanggal_update, waktu_scrape, beli, jual
      FROM kurs_erate
      WHERE mata_uang = $1
      ORDER BY waktu_scrape DESC
      LIMIT 80
    `;
    const result = await pool.query(q, [mataUang]);
    const rows = result.rows;

    const filtered = [];
    let b = null,
      j = null;

    for (const r of rows) {
      if (r.beli !== b || r.jual !== j) {
        filtered.push({
          ...r,
          waktu_scrape: toWIB(r.waktu_scrape),
        });
        b = r.beli;
        j = r.jual;
      }
    }

    res.json(filtered.slice(0, 20));
  } catch (err) {
    log("error.log", "Today error: " + err);
    res.json({ error: err.message });
  }
});

// =====================================================================
// 3️⃣ ANALISIS LENGKAP + INDIKATOR
// =====================================================================
router.get("/analyze/:mata_uang", async (req, res) => {
  const mataUang = req.params.mata_uang.toUpperCase();

  try {
    // === DATA TERBARU ===
    const latest = await pool.query(
      `
      SELECT * 
      FROM kurs_erate
      WHERE mata_uang = $1
      ORDER BY waktu_scrape DESC
      LIMIT 1
      `,
      [mataUang]
    );

    if (!latest.rows.length)
      return res
        .status(404)
        .json({ error: "Data tidak ditemukan untuk " + mataUang });

    const lastRow = latest.rows[0];
    lastRow.waktu_scrape_wib = toWIB(lastRow.waktu_scrape);

    // === DATA UNTUK INDIKATOR (30–60 titik) ===
    const hist = await pool.query(
      `
      SELECT beli, jual
      FROM kurs_erate
      WHERE mata_uang = $1
      ORDER BY waktu_scrape DESC
      LIMIT 60
      `,
      [mataUang]
    );

    const beliVals = hist.rows.map((r) => num(r.beli)).reverse();
    const jualVals = hist.rows.map((r) => num(r.jual)).reverse();
    const hargaVals = beliVals;
    const latestPrice = hargaVals[hargaVals.length - 1];

    // === Hitung semua indikator ===
    const rsiBeli = calculateRSI(beliVals);
    const rsiJual = calculateRSI(jualVals);

    const macd = calculateMACD(hargaVals);

    const ema12 = calculateEMA(hargaVals, 12);
    const sma12 = calculateSMA(hargaVals, 12);
    const trendSignal = analyzeTrend(latestPrice, ema12, sma12);

    const bb = calculateBollingerBands(hargaVals, 20, 2);
    const bbSignal = interpretBollinger(latestPrice, bb);

    const sr = calculateSupportResistance(hargaVals);
    const srSignal = interpretSR(latestPrice, sr);

    const tsi = calculateTSI(hargaVals);
    const tsiSignal = interpretTSI(tsi);
    
    const ich = calculateIchimoku(hargaVals);
    const stoch = calculateStochastic(hargaVals);
    const fibo = calculateFibonacci(hargaVals);
    const mfi = calculateMFI(hargaVals);
    
    // === Candlestick OHLC pseudo ===
    const ohlc = hargaVals.map((v, i, arr) => {
      const open = i > 0 ? arr[i - 1] : v;
      return {
        open,
        high: Math.max(v, open),
        low: Math.min(v, open),
        close: v,
      };
    });
    const candle = detectCandlestickPattern(ohlc);

    const pseudoVol = hargaVals.map((v, i) =>
      i === 0 ? 1 : Math.max(1, Math.abs(v - hargaVals[i - 1]))
    );

    const obv = calculateOBV(hargaVals, pseudoVol);
    const atr = calculateATR(ohlc);
    const adx = calculateADX(ohlc);

    let sar = null;
    try {
      sar = calculateParabolicSAR(hargaVals);
    } catch (e) {
      log("error.log", "Parabolic SAR error: " + e);
    }

    const pivot = calculatePivotPoints(hargaVals);

    // =====================================================================
    // 3 / 7 / 30 HARI STATISTIK
    // =====================================================================
    const periods = [3, 7, 30];
    const stats = {};

    for (const day of periods) {
      const s = await pool.query(
        `
        SELECT
          MIN(beli) AS min_beli,
          MAX(beli) AS max_beli,
          AVG(beli) AS avg_beli,
          MIN(jual) AS min_jual,
          MAX(jual) AS max_jual,
          AVG(jual) AS avg_jual
        FROM kurs_erate
        WHERE mata_uang = $1
          AND waktu_scrape >= NOW() - INTERVAL '${day} days'
        `,
        [mataUang]
      );

      if (s.rows[0].min_beli !== null) {
        stats[day] = {
          minBeli: Number(s.rows[0].min_beli),
          maxBeli: Number(s.rows[0].max_beli),
          avgBeli: Number(s.rows[0].avg_beli),
          minJual: Number(s.rows[0].min_jual),
          maxJual: Number(s.rows[0].max_jual),
          avgJual: Number(s.rows[0].avg_jual),
        };
      }
    }

    // =====================================================================
    // REKOMENDASI
    // =====================================================================
    let rekom = "⚪ Netral.";
    let warna = "#999";

    if (rsiBeli <= 30 && /UP|Bull/i.test(trendSignal)) {
      rekom = "🟢 Oversold + tren naik → BUY";
      warna = "#28a745";
    } else if (rsiBeli >= 70 && /DOWN|Bear/i.test(trendSignal)) {
      rekom = "🔴 Overbought + tren turun → SELL";
      warna = "#dc3545";
    }

    // =====================================================================
    // RESPONSE JSON
    // =====================================================================
    res.json({
      mata_uang: mataUang,
      kurs_terakhir: lastRow.tanggal_update,
      waktu_scrape: lastRow.waktu_scrape_wib,
      beli: lastRow.beli,
      jual: lastRow.jual,
      hasil: stats,
      rekomendasi: { teks: rekom, warna },

      rsi: {
        beli: {
          value: rsiBeli,
          signal:
            rsiBeli >= 70 ? "SELL" : rsiBeli <= 30 ? "BUY" : "NEUTRAL",
        },
        jual: {
          value: rsiJual,
          signal:
            rsiJual >= 70 ? "SELL" : rsiJual <= 30 ? "BUY" : "NEUTRAL",
        },
      },

      macd,
      ema_sma: { ema: ema12, sma: sma12, trend: trendSignal },
      bollinger: { ...bb, signal: bbSignal },
      support_resistance: { ...sr, signal: srSignal },
      tsi: { value: tsi, signal: tsiSignal },
      candlestick: candle,
      adx,
      obv,
      atr,
      stochastic: stoch,
      ichimoku: ich,
      fibonacci: fibo,
      mfi,
      sar,
      pivot,
    });
  } catch (err) {
    log("error.log", "Analysis error: " + err);
    console.error(err);
    res.json({ error: "Analysis error: " + err.message });
  }
});

// =====================================================================
// 4️⃣ Ranking 3 & 7 hari
// =====================================================================
router.get("/rank/:mata_uang", async (req, res) => {
  const mataUang = req.params.mata_uang.toUpperCase();

  try {
    const periods = [3, 7];
    const out = {};

    for (const d of periods) {
      const q = `
        SELECT tanggal_update AS tanggal, beli, jual
        FROM kurs_erate
        WHERE mata_uang = $1
          AND waktu_scrape >= NOW() - INTERVAL '${d} days'
        ORDER BY waktu_scrape DESC
      `;

      const rows = (await pool.query(q, [mataUang])).rows.map((r) => ({
        tanggal: r.tanggal,
        beli: num(r.beli),
        jual: num(r.jual),
      }));

      if (!rows.length) continue;

      out[d] = {
        lowest: [...rows].sort((a, b) => a.beli - b.beli).slice(0, 5),
        highest: [...rows].sort((a, b) => b.beli - a.beli).slice(0, 5),
        lowestSell: [...rows].sort((a, b) => a.jual - b.jual).slice(0, 5),
        highestSell: [...rows].sort((a, b) => b.jual - a.jual).slice(0, 5),
      };
    }

    res.json(out);
  } catch (err) {
    log("error.log", "Ranking error: " + err);
    res.json({ error: "Ranking error: " + err.message });
  }
});

// =====================================================================
// 5️⃣ Grafik 30 hari
// =====================================================================
router.get("/trend/:mata_uang", async (req, res) => {
  const mataUang = req.params.mata_uang.toUpperCase();

  try {
    const q = `
      SELECT tanggal_update, beli, jual
      FROM kurs_erate
      WHERE mata_uang = $1
        AND waktu_scrape >= NOW() - INTERVAL '30 days'
      ORDER BY waktu_scrape ASC
    `;

    const rows = (await pool.query(q, [mataUang])).rows.map((r) => ({
      tanggal: r.tanggal_update,
      beli: num(r.beli),
      jual: num(r.jual),
    }));

    res.json(rows);
  } catch (err) {
    log("error.log", "Trend error: " + err);
    res.json({ error: err.message });
  }
});

// =====================================================================
// 5️⃣b Grafik Multi Range (90 hari, 180 hari, 365 hari)
// =====================================================================
router.get("/trend/:mata_uang/:days", async (req, res) => {
  const mataUang = req.params.mata_uang.toUpperCase();
  const days = parseInt(req.params.days, 10);

  const allowed = [90, 180, 365];
  if (!allowed.includes(days)) {
    return res.status(400).json({ error: "Range tidak didukung." });
  }

  try {
    const q = `
      SELECT tanggal_update, beli, jual
      FROM kurs_erate
      WHERE mata_uang = $1
        AND waktu_scrape >= NOW() - INTERVAL '${days} days'
      ORDER BY waktu_scrape ASC
    `;

    const rows = (await pool.query(q, [mataUang])).rows.map((r) => ({
      tanggal: r.tanggal_update,
      beli: num(r.beli),
      jual: num(r.jual),
    }));

    res.json(rows);
  } catch (err) {
    log("error.log", "Trend " + days + " error: " + err);
    res.json({ error: err.message });
  }
});

// =====================================================================
// EXPORT
// =====================================================================
module.exports = router;
