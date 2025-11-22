// ======================================================================
// pivot_points.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// Helper angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// Helper toFixed aman untuk null/NaN
function fix(v) {
  const n = Number(v);
  return isNaN(n) ? null : Number(n.toFixed(4));
}

// ======================================================================
// Pivot Points — Classic (TradingView) — UNIVERSAL VERSION
// ======================================================================
function calculatePivotPoints(prices) {
  // Validasi array
  if (!Array.isArray(prices) || prices.length < 3) {
    return {
      pivot: null,
      S1: null, S2: null, S3: null,
      R1: null, R2: null, R3: null,
      interpretation: "⚪ Data kurang"
    };
  }

  // Normalisasi angka
  const clean = prices
    .map(numSafe)
    .filter(v => v !== null);

  if (clean.length < 3) {
    return {
      pivot: null,
      S1: null, S2: null, S3: null,
      R1: null, R2: null, R3: null,
      interpretation: "⚪ Data tidak valid"
    };
  }

  // Ambil 3 harga terakhir
  const last3 = clean.slice(-3);
  const high = Math.max(...last3);
  const low = Math.min(...last3);
  const close = clean[clean.length - 1];

  // Jika semua harga sama → pasar flat
  if (high === low) {
    return {
      pivot: fix(close),
      S1: fix(close - 0.005),
      S2: fix(close - 0.010),
      S3: fix(close - 0.015),
      R1: fix(close + 0.005),
      R2: fix(close + 0.010),
      R3: fix(close + 0.015),
      interpretation: "⚪ Pasar flat — pivot tidak relevan"
    };
  }

  // ================================
  // Classic Pivot Formula
  // ================================
  const P = (high + low + close) / 3;

  const R1 = (2 * P) - low;
  const S1 = (2 * P) - high;

  const R2 = P + (high - low);
  const S2 = P - (high - low);

  const R3 = high + 2 * (P - low);
  const S3 = low - 2 * (high - P);

  // Interpretasi aman
  let interpretation = "⚪ Sideway";
  if (close > P) interpretation = "🟢 Bullish (harga di atas pivot)";
  if (close < P) interpretation = "🔴 Bearish (harga di bawah pivot)";

  return {
    pivot: fix(P),
    R1: fix(R1),
    S1: fix(S1),
    R2: fix(R2),
    S2: fix(S2),
    R3: fix(R3),
    S3: fix(S3),
    interpretation
  };
}

module.exports = { calculatePivotPoints };
