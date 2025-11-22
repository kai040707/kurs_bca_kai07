// ======================================================================
// ichimoku.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// Angka aman universal
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// Highest/Lowest aman
function highest(values) {
  const clean = values.map(numSafe).filter(v => v !== null);
  if (!clean.length) return null;
  return Math.max(...clean);
}

function lowest(values) {
  const clean = values.map(numSafe).filter(v => v !== null);
  if (!clean.length) return null;
  return Math.min(...clean);
}

// ======================================================================
// ICHIMOKU UNIVERSAL
// ======================================================================
function calculateIchimoku(prices) {
  // Sanitasi harga
  const clean = prices.map(numSafe).filter(v => v !== null);

  if (!Array.isArray(prices) || clean.length < 52) {
    return {
      tenkan: null,
      kijun: null,
      spanA: null,
      spanB: null,
      chikou: null,
      cloudSignal: "⚪ Data kurang (butuh minimal 52 candle)"
    };
  }

  // Window Ichimoku
  const last = clean[clean.length - 1];
  const chikou = clean[clean.length - 26] ?? clean[0];

  const high9 = highest(clean.slice(-9));
  const low9 = lowest(clean.slice(-9));

  const high26 = highest(clean.slice(-26));
  const low26 = lowest(clean.slice(-26));

  const high52 = highest(clean.slice(-52));
  const low52 = lowest(clean.slice(-52));

  // Jika ada nilai null, return sinyal aman
  if ([high9, low9, high26, low26, high52, low52].includes(null)) {
    return {
      tenkan: null,
      kijun: null,
      spanA: null,
      spanB: null,
      chikou,
      cloudSignal: "⚪ Data tidak cukup / invalid"
    };
  }

  const tenkan = (high9 + low9) / 2;
  const kijun = (high26 + low26) / 2;
  const spanA = (tenkan + kijun) / 2;
  const spanB = (high52 + low52) / 2;

  // Interpretasi aman
  let cloudSignal = "⚪ Sideways (inside cloud)";

  // Cloud upper/lower normalize
  const cloudHigh = Math.max(spanA, spanB);
  const cloudLow  = Math.min(spanA, spanB);

  if (last > cloudHigh) cloudSignal = "🟢 Kuat naik (above cloud)";
  else if (last < cloudLow) cloudSignal = "🔴 Kuat turun (below cloud)";

  return {
    tenkan: Number(tenkan.toFixed(4)),
    kijun: Number(kijun.toFixed(4)),
    spanA: Number(spanA.toFixed(4)),
    spanB: Number(spanB.toFixed(4)),
    chikou,
    cloudSignal
  };
}

module.exports = { calculateIchimoku };
