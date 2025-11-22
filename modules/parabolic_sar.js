// ======================================================================
// parabolic_sar.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// Wilder's Parabolic SAR with Anti-NaN & Anti-Crash Protection
// ======================================================================

// helper angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

function fix(v) {
  const n = Number(v);
  return isNaN(n) || !isFinite(n) ? null : Number(n.toFixed(4));
}

// ======================================================================
// Parabolic SAR UNIVERSAL
// ======================================================================
function calculateParabolicSAR(prices, step = 0.02, maxAF = 0.2) {
  // Validasi input
  if (!Array.isArray(prices) || prices.length < 5) {
    return {
      sar: null,
      trend: "UNKNOWN",
      signal: "⚪ Data kurang",
      interpretation: "⚪ Data kurang"
    };
  }

  // Bersihkan data angka
  const clean = prices
    .map(numSafe)
    .filter(v => v !== null);

  if (clean.length < 5) {
    return {
      sar: null,
      trend: "UNKNOWN",
      signal: "⚪ Data tidak valid",
      interpretation: "⚪ Data tidak valid"
    };
  }

  // Inisialisasi
  let sar = clean[0];
  let ep = clean[0];    
  let af = step;
  let uptrend = true;

  for (let i = 1; i < clean.length; i++) {
    sar = sar + af * (ep - sar);

    // Proteksi NaN / Infinity
    if (!isFinite(sar)) sar = clean[i - 1];

    const price = clean[i];

    if (uptrend) {
      // Update extreme point
      if (price > ep) {
        ep = price;
        af = Math.min(af + step, maxAF);
      }
      // Reversal ke downtrend
      if (price < sar) {
        uptrend = false;
        sar = ep;
        ep = price;
        af = step;
      }
    } else {
      // Downtrend update EP
      if (price < ep) {
        ep = price;
        af = Math.min(af + step, maxAF);
      }
      // Reversal ke uptrend
      if (price > sar) {
        uptrend = true;
        sar = ep;
        ep = price;
        af = step;
      }
    }
  }

  const last = clean[clean.length - 1];

  // Hitung signal
  let signal = "⚪ Netral";
  if (uptrend && sar < last) signal = "🟢 BUY (SAR di bawah harga)";
  if (!uptrend && sar > last) signal = "🔴 SELL (SAR di atas harga)";

  return {
    sar: fix(sar),
    trend: uptrend ? "UPTREND" : "DOWNTREND",
    signal,
    interpretation: signal
  };
}

module.exports = { calculateParabolicSAR };
