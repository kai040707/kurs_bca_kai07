// ======================================================================
// candlestick.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// ======================================================================

// Helper angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// ======================================================================
// DETECT CANDLESTICK PATTERN — UNIVERSAL
// ======================================================================
function detectCandlestickPattern(ohlcData) {
  if (!Array.isArray(ohlcData) || ohlcData.length < 3) {
    return {
      pattern: "⚪ Tidak ada data cukup",
      interpretation: "Netral"
    };
  }

  // Ambil 3 candle terakhir
  const lastRaw = ohlcData[ohlcData.length - 1];
  const prevRaw = ohlcData[ohlcData.length - 2];
  const prev2Raw = ohlcData[ohlcData.length - 3];

  // Bersihkan input
  const last = {
    open:  numSafe(lastRaw.open),
    high:  numSafe(lastRaw.high),
    low:   numSafe(lastRaw.low),
    close: numSafe(lastRaw.close)
  };
  const prev = {
    open:  numSafe(prevRaw.open),
    high:  numSafe(prevRaw.high),
    low:   numSafe(prevRaw.low),
    close: numSafe(prevRaw.close)
  };
  const prev2 = {
    open:  numSafe(prev2Raw.open),
    high:  numSafe(prev2Raw.high),
    low:   numSafe(prev2Raw.low),
    close: numSafe(prev2Raw.close)
  };

  // Jika ada nilai tidak valid → return netral
  if (
    Object.values(last).includes(null) ||
    Object.values(prev).includes(null) ||
    Object.values(prev2).includes(null)
  ) {
    return {
      pattern: "⚪ Data candlestick tidak valid",
      interpretation: "Netral"
    };
  }

  // Hitungan aman
  const body = Math.abs(last.close - last.open);
  const range = Math.max(1e-9, last.high - last.low); // anti-zero-division
  const upperShadow = last.high - Math.max(last.close, last.open);
  const lowerShadow = Math.min(last.close, last.open) - last.low;

  const isBull = last.close > last.open;
  const isBear = last.close < last.open;

  const priorTrendUp = prev.close > prev2.close;
  const priorTrendDown = prev.close < prev2.close;

  // ======================================================================
  // 1️⃣ DOJI (body sangat kecil)
  // ======================================================================
  if (body / range < 0.1) {
    return {
      pattern: "⚫ Doji",
      interpretation: "Pasar ragu / potensi reversal (butuh konfirmasi)."
    };
  }

  // ======================================================================
  // 2️⃣ BULLISH ENGULFING
  // ======================================================================
  if (
    isBull &&
    prev.close < prev.open &&              // candle sebelumnya bearish
    last.close > prev.open &&             // close engulf
    last.open < prev.close &&             // open engulf
    priorTrendDown                       // tren sebelumnya turun
  ) {
    return {
      pattern: "🟢 Bullish Engulfing",
      interpretation: "Sinyal reversal naik setelah tren turun."
    };
  }

  // ======================================================================
  // 3️⃣ BEARISH ENGULFING
  // ======================================================================
  if (
    isBear &&
    prev.close > prev.open &&             // candle sebelumnya bullish
    last.close < prev.open &&
    last.open > prev.close &&
    priorTrendUp
  ) {
    return {
      pattern: "🔴 Bearish Engulfing",
      interpretation: "Sinyal reversal turun setelah tren naik."
    };
  }

  // ======================================================================
  // 4️⃣ HAMMER (Reversal Naik)
  // ======================================================================
  if (
    lowerShadow > 2 * body &&
    upperShadow < body &&
    priorTrendDown
  ) {
    return {
      pattern: "🔨 Hammer",
      interpretation: "Reversal naik di area bawah."
    };
  }

  // ======================================================================
  // 5️⃣ SHOOTING STAR (Reversal Turun)
  // ======================================================================
  if (
    upperShadow > 2 * body &&
    lowerShadow < body &&
    priorTrendUp
  ) {
    return {
      pattern: "🌠 Shooting Star",
      interpretation: "Reversal turun di area puncak."
    };
  }

  return {
    pattern: "⚪ Tidak ada pola signifikan",
    interpretation: "Netral / lanjutan tren."
  };
}

module.exports = { detectCandlestickPattern };
