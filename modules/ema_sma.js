// ======================================================================
// ema_sma.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// Helper angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// ======================================================================
// SIMPLE MOVING AVERAGE (SMA) — UNIVERSAL
// ======================================================================
function calculateSMA(values, period = 7) {
  if (!Array.isArray(values) || values.length < period) return null;

  // Sanitasi nilai
  const clean = values.map(numSafe).filter(v => v !== null);
  if (clean.length < period) return null;

  const slice = clean.slice(-period);
  const sum = slice.reduce((a, b) => a + b, 0);
  const avg = sum / slice.length;

  return isFinite(avg) ? Number(avg.toFixed(4)) : null;
}

// ======================================================================
// EXPONENTIAL MOVING AVERAGE (EMA) — UNIVERSAL
// ======================================================================
function calculateEMA(values, period = 12) {
  if (!Array.isArray(values) || values.length === 0) return null;

  // Bersihkan data
  const clean = values.map(numSafe);
  const seed = clean.find(v => v !== null);

  if (seed === undefined) return null;

  const k = 2 / (period + 1);
  let ema = seed;

  for (let i = 0; i < clean.length; i++) {
    const price = clean[i] !== null ? clean[i] : ema;
    ema = price * k + ema * (1 - k);

    if (!isFinite(ema)) ema = price || seed;
  }

  return Number(ema.toFixed(4));
}

// ======================================================================
// TREND ANALYZER — UNIVERSAL
// ======================================================================
function analyzeTrend(latest, ema, sma) {
  const L = numSafe(latest);
  const E = numSafe(ema);
  const S = numSafe(sma);

  if (L === null || E === null || S === null) {
    return "⚪ Data tidak cukup";
  }

  // Kondisi Uptrend
  if (L > E && L > S) return "🟢 Uptrend (BUY bias)";

  // Kondisi Downtrend
  if (L < E && L < S) return "🔴 Downtrend (SELL bias)";

  // Kondisi Netral
  return "⚪ Sideway / Netral";
}

module.exports = { calculateEMA, calculateSMA, analyzeTrend };
