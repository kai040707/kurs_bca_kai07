// ======================================================================
// bollinger.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// 🔒 Helper untuk angka aman (anti-NaN, anti-null)
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// 🔒 Helper toFixed aman
function fix(v, d = 4) {
  const n = Number(v);
  return isFinite(n) ? Number(n.toFixed(d)) : null;
}

// ======================================================================
// 1️⃣ SMA UNIVERSAL
// ======================================================================
function calculateSMA(values, period) {
  if (!Array.isArray(values) || values.length < period) return null;

  const slice = values
    .slice(-period)
    .map(numSafe)
    .filter(v => v !== null);

  if (slice.length < period) return null;

  const mean = slice.reduce((a, b) => a + b, 0) / slice.length;

  return isFinite(mean) ? mean : null;
}

// ======================================================================
// 2️⃣ STANDARD DEVIATION (STDDEV) UNIVERSAL
// ======================================================================
function calculateStd(values, period, mean) {
  if (!Array.isArray(values) || values.length < period) return null;
  if (mean === null) return null;

  const slice = values
    .slice(-period)
    .map(numSafe)
    .filter(v => v !== null);

  if (slice.length < period) return null;

  const variance =
    slice.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / slice.length;

  const sd = Math.sqrt(variance);
  return isFinite(sd) ? sd : null;
}

// ======================================================================
// 3️⃣ BOLLINGER BANDS UNIVERSAL
// ======================================================================
function calculateBollingerBands(values, period = 20, multiplier = 2) {
  if (!Array.isArray(values) || values.length < period) return null;

  const clean = values.map(numSafe).filter(v => v !== null);
  if (clean.length < period) return null;

  const sma = calculateSMA(clean, period);
  const std = calculateStd(clean, period, sma);

  if (sma === null || std === null) return null;

  const upper = sma + multiplier * std;
  const lower = sma - multiplier * std;

  return {
    sma: fix(sma),
    upper: fix(upper),
    lower: fix(lower),
  };
}

// ======================================================================
// 4️⃣ INTERPRETASI UNIVERSAL
// ======================================================================
function interpretBollinger(latest, bands) {
  const L = numSafe(latest);

  if (L === null || !bands) return "⚪ Data tidak cukup untuk analisis.";
  if (bands.upper === null || bands.lower === null)
    return "⚪ Data band tidak valid.";

  if (L >= bands.upper)
    return "🔴 Harga menyentuh Upper Band — potensi SELL / overbought.";

  if (L <= bands.lower)
    return "🟢 Harga menyentuh Lower Band — potensi BUY / oversold.";

  return "⚪ Harga di tengah band — netral.";
}

module.exports = { calculateBollingerBands, interpretBollinger };
