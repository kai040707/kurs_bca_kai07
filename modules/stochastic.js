// ======================================================================
// stochastic.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// Simple Moving Average aman
function SMA(values, period) {
  if (!Array.isArray(values) || values.length < period) return null;

  const clean = values
    .map(v => (isNaN(v) ? null : Number(v)))
    .filter(v => v !== null);

  if (clean.length < period) return null;

  const slice = clean.slice(-period);
  const sum = slice.reduce((a, b) => a + b, 0);
  return sum / slice.length;
}

// ======================================================================
// STOCHASTIC OSCILLATOR — UNIVERSAL VERSION
// ======================================================================
function calculateStochastic(prices, period = 14, smoothK = 3, smoothD = 3) {
  // Validasi array
  if (!Array.isArray(prices) || prices.length < period + smoothK + smoothD) {
    return { k: null, d: null, interpretation: "⚪ Data tidak cukup" };
  }

  // Normalisasi angka
  const clean = prices.map(v => (isNaN(v) ? null : Number(v))).filter(v => v !== null);

  if (clean.length < period + smoothK + smoothD) {
    return { k: null, d: null, interpretation: "⚪ Data tidak cukup" };
  }

  // RANGE 14 TERAKHIR
  const slice14 = clean.slice(-period);
  const lowest = Math.min(...slice14);
  const highest = Math.max(...slice14);
  const close = clean[clean.length - 1];

  // Jika stagnan atau tidak ada range → Stochastic tidak valid
  if (highest === lowest) {
    return {
      k: 50,
      d: 50,
      interpretation: "⚪ Pasar datar (flat) — tidak ada momentum."
    };
  }

  // Raw %K
  let rawK = ((close - lowest) / (highest - lowest)) * 100;
  if (isNaN(rawK) || !isFinite(rawK)) rawK = 50;

  // ================================================================
  // Hitung deret %K untuk smoothing
  // ================================================================
  const kSeries = [];

  for (let i = clean.length - (period + smoothK); i < clean.length - period + 1; i++) {
    const window = clean.slice(i, i + period);
    if (window.length < period) continue;

    const lo = Math.min(...window);
    const hi = Math.max(...window);
    const cl = clean[i + period - 1];

    let kVal = hi === lo ? 50 : ((cl - lo) / (hi - lo)) * 100;
    if (isNaN(kVal) || !isFinite(kVal)) kVal = 50;

    kSeries.push(kVal);
  }

  // ================================================================
  // Smooth %K dan %D
  // ================================================================
  const K = SMA(kSeries, smoothK);
  const D = SMA(kSeries.slice(-smoothD * 2), smoothD);

  const Kfinal = K === null ? null : Number(K.toFixed(2));
  const Dfinal = D === null ? null : Number(D.toFixed(2));

  // ================================================================
  // Interpretasi Universal
  // ================================================================
  let interpretation = "⚪ Netral";

  if (Kfinal !== null) {
    if (Kfinal >= 80) interpretation = "🔴 Overbought – potensi SELL";
    else if (Kfinal <= 20) interpretation = "🟢 Oversold – potensi BUY";
    else if (Dfinal !== null && Kfinal > Dfinal) interpretation = "🟢 Momentum BUY";
    else if (Dfinal !== null && Kfinal < Dfinal) interpretation = "🔴 Momentum SELL";
  }

  return {
    k: Kfinal,
    d: Dfinal,
    interpretation
  };
}

module.exports = { calculateStochastic };
