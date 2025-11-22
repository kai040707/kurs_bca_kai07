// ======================================================================
// fibonacci.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// Fibonacci Retracement PRO (tanpa extension) dengan sanitasi penuh
// ======================================================================

// Helper: angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// Helper aman untuk toFixed
function fix(v, d = 2) {
  const n = Number(v);
  return isFinite(n) ? Number(n.toFixed(d)) : null;
}

// ======================================================================
// FALLBACK SIDEWAYS (ketika tidak ada swing high/low valid)
// ======================================================================
function fallbackSideways(closes, latest) {
  const clean = closes.map(numSafe).filter(v => v !== null);
  if (!clean.length) {
    return {
      levels: {},
      trend: "SIDEWAYS",
      bias: "NEUTRAL",
      zone: "RANGE",
      swing: null,
      interpretation: "⚪ Data tidak valid."
    };
  }

  const high = Math.max(...clean);
  const low = Math.min(...clean);
  const mid = (high + low) / 2;

  return {
    levels: {
      HIGH: fix(high),
      LOW: fix(low),
      MIDPOINT: fix(mid),
    },
    trend: "SIDEWAYS",
    bias: "NEUTRAL",
    zone: "RANGE",
    swing: null,
    interpretation: "⚪ Harga bergerak di dalam range — tidak ada trend jelas."
  };
}

// ======================================================================
// FIBONACCI UNIVERSAL
// ======================================================================
function calculateFibonacci(prices = []) {
  // Validasi awal
  if (!Array.isArray(prices) || prices.length < 10) {
    return {
      levels: {},
      trend: "UNKNOWN",
      bias: "NEUTRAL",
      swing: null,
      zone: null,
      interpretation: "❌ Data tidak cukup untuk Fibonacci PRO (≥ 10 candle).",
    };
  }

  // Sanitasi angka
  const closes = prices.map(numSafe).filter(v => v !== null);
  if (closes.length < 10) {
    return fallbackSideways(closes);
  }

  const latest = closes[closes.length - 1];

  // ======================================================================
  // 1️⃣ DETEKSI SWING HIGH & LOW (pivot)
  // ======================================================================
  const window = 3;
  const swingHighs = [];
  const swingLows = [];

  for (let i = window; i < closes.length - window; i++) {
    const p = closes[i];
    if (p === null) continue;

    let isHigh = true;
    let isLow = true;

    for (let j = i - window; j <= i + window; j++) {
      if (j === i || closes[j] === null) continue;
      if (closes[j] >= p) isHigh = false;
      if (closes[j] <= p) isLow = false;
    }

    if (isHigh) swingHighs.push({ index: i, price: p });
    if (isLow) swingLows.push({ index: i, price: p });
  }

  if (!swingHighs.length || !swingLows.length) {
    return fallbackSideways(closes, latest);
  }

  const lastHigh = swingHighs[swingHighs.length - 1];
  const lastLow = swingLows[swingLows.length - 1];

  // ======================================================================
  // 2️⃣ TENTUKAN SWING UTAMA
  // ======================================================================
  let swingDirection = "SIDEWAYS";
  let anchorLow, anchorHigh;

  if (lastLow.index < lastHigh.index) {
    swingDirection = "UPSWING";
    anchorLow = lastLow;
    anchorHigh = lastHigh;
  } else {
    swingDirection = "DOWNSWING";
    anchorLow = lastLow;
    anchorHigh = lastHigh;
  }

  const diff = anchorHigh.price - anchorLow.price;

  if (!isFinite(diff) || diff === 0) {
    return fallbackSideways(closes, latest);
  }

  // ======================================================================
  // 3️⃣ HITUNG LEVEL FIBONACCI DARI SWING
  // ======================================================================
  let levels = {};
  let trend = "SIDEWAYS";
  let bias = "NEUTRAL";
  let zone = null;
  let interpretation = "⚪ Tidak ada dominasi tren.";

  // ======================
  // UPSWING (Bullish)
  // ======================
  if (swingDirection === "UPSWING") {
    trend = "UPTREND";
    bias = "BULLISH";

    const low = anchorLow.price;
    const high = anchorHigh.price;

    levels = {
      "0% (LOW)": fix(low),
      "23.6%": fix(low + diff * 0.236),
      "38.2%": fix(low + diff * 0.382),
      "50%": fix(low + diff * 0.5),
      "61.8%": fix(low + diff * 0.618),
      "78.6%": fix(low + diff * 0.786),
      "100% (HIGH)": fix(high),
    };

    const ratio = (high - latest) / diff;

    if (ratio <= 0.236) {
      zone = "SHALLOW_PULLBACK";
      interpretation = "🟢 Pullback dangkal — tren bullish masih kuat.";
    } else if (ratio <= 0.382) {
      zone = "LIGHT_RETRACEMENT";
      interpretation = "🟢 Retracement ringan, uptrend sehat.";
    } else if (ratio <= 0.618) {
      zone = "GOLDEN_ZONE";
      interpretation = "🟢 Golden Zone — area BUY ideal.";
    } else if (ratio <= 0.786) {
      zone = "DEEP_RETRACEMENT";
      interpretation = "🟠 Koreksi dalam — risiko reversal naik.";
    } else {
      zone = "TREND_WEAKENING";
      interpretation = "🔴 Uptrend melemah, hati–hati potensi reversal.";
    }
  }

  // ======================
  // DOWNSWING (Bearish)
  // ======================
  else if (swingDirection === "DOWNSWING") {
    trend = "DOWNTREND";
    bias = "BEARISH";

    const high = anchorHigh.price;
    const low = anchorLow.price;

    levels = {
      "0% (HIGH)": fix(high),
      "23.6%": fix(high - diff * 0.236),
      "38.2%": fix(high - diff * 0.382),
      "50%": fix(high - diff * 0.5),
      "61.8%": fix(high - diff * 0.618),
      "78.6%": fix(high - diff * 0.786),
      "100% (LOW)": fix(low),
    };

    const ratio = (latest - low) / diff;

    if (ratio <= 0.236) {
      zone = "SHALLOW_PULLBACK";
      interpretation = "🔴 Rebound kecil — SELL agresif.";
    } else if (ratio <= 0.382) {
      zone = "LIGHT_RETRACEMENT";
      interpretation = "🔴 Retracement ringan — downtrend sehat.";
    } else if (ratio <= 0.618) {
      zone = "GOLDEN_ZONE";
      interpretation = "🔴 Golden Zone — area SELL terbaik.";
    } else if (ratio <= 0.786) {
      zone = "DEEP_RETRACEMENT";
      interpretation = "🟡 Koreksi dalam — risiko reversal meningkat.";
    } else {
      zone = "TREND_WEAKENING";
      interpretation = "🟢 Downtrend melemah — potensi reversal.";
    }
  }

  return {
    levels,
    trend,
    bias,
    swing: {
      direction: swingDirection,
      anchorLow,
      anchorHigh,
    },
    zone,
    interpretation,
  };
}

module.exports = { calculateFibonacci };
