// ======================================================================
// modules/tsi.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// EMA universal, aman terhadap NaN dan data tidak valid
function ema(values, period) {
  if (!Array.isArray(values) || values.length === 0) return [];

  const valid = values.map(v => (isNaN(v) ? 0 : Number(v)));

  const k = 2 / (period + 1);
  const out = [];
  let emaVal = valid[0];

  for (let i = 0; i < valid.length; i++) {
    const v = valid[i];
    emaVal = i === 0 ? v : v * k + emaVal * (1 - k);
    out.push(emaVal);
  }
  return out;
}

// ======================================================================
// TSI UNIVERSAL
// ======================================================================
function calculateTSI(prices, r = 25, s = 13) {
  // Proteksi data
  if (!Array.isArray(prices) || prices.length < r + s + 5) return 0;

  // Normalisasi harga
  const clean = prices.map(p => (isNaN(p) ? 0 : Number(p)));

  const momentum = [];
  const absMomentum = [];

  for (let i = 1; i < clean.length; i++) {
    const diff = clean[i] - clean[i - 1];
    momentum.push(diff);
    absMomentum.push(Math.abs(diff));
  }

  if (momentum.length === 0) return 0;

  // Step EMA 1
  const ema1_mom = ema(momentum, r);
  const ema1_abs = ema(absMomentum, r);

  if (ema1_mom.length === 0 || ema1_abs.length === 0) return 0;

  // Step EMA 2
  const ema2_mom = ema(ema1_mom, s);
  const ema2_abs = ema(ema1_abs, s);

  if (ema2_mom.length === 0 || ema2_abs.length === 0) return 0;

  const lastMom = ema2_mom[ema2_mom.length - 1];
  const lastAbs = ema2_abs[ema2_abs.length - 1];

  if (!lastAbs || isNaN(lastAbs) || lastAbs === 0) return 0;

  const tsi = 100 * (lastMom / lastAbs);

  if (isNaN(tsi) || !isFinite(tsi)) return 0;

  return Number(tsi.toFixed(2));
}

// ======================================================================
// Interpretasi universal
// ======================================================================
function interpretTSI(tsiValue) {
  const v = Number(tsiValue);
  if (isNaN(v)) return "⚪ Tidak ada sinyal.";

  if (v > 25) return "🟢 Tren kuat naik (bullish).";
  if (v < -25) return "🔴 Tren kuat turun (bearish).";

  return "⚪ Tren lemah / sideways.";
}

module.exports = { calculateTSI, interpretTSI };
