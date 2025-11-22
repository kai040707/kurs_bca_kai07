// ======================================================================
// atr.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// Average True Range (ATR) — Wilder's Method
// ======================================================================

// Helper angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// ======================================================================
// prices = array of OHLC: [{open, high, low, close}, ...]
// ======================================================================
function calculateATR(prices, period = 14) {
  if (!Array.isArray(prices) || prices.length < period + 1) {
    return {
      value: null,
      interpretation: "⚪ Data tidak cukup untuk ATR",
    };
  }

  // Sanitasi dan validasi OHLC
  const clean = prices
    .map(c => ({
      open: numSafe(c.open),
      high: numSafe(c.high),
      low: numSafe(c.low),
      close: numSafe(c.close),
    }))
    .filter(
      c =>
        c.open !== null &&
        c.high !== null &&
        c.low !== null &&
        c.close !== null
    );

  if (clean.length < period + 1) {
    return {
      value: null,
      interpretation: "⚪ Data OHLC tidak valid",
    };
  }

  const TR = [];

  for (let i = 1; i < clean.length; i++) {
    const prevClose = clean[i - 1].close;
    const high = clean[i].high;
    const low = clean[i].low;

    const tr = Math.max(
      high - low,                  // Range candle
      Math.abs(high - prevClose),  // Gap up
      Math.abs(prevClose - low)    // Gap down
    );

    TR.push(tr);
  }

  // Ambil periode terbaru
  const slice = TR.slice(-period);
  const atrRaw = slice.reduce((a, b) => a + b, 0) / period;

  const atr = Number(atrRaw.toFixed(4));
  const lastPrice = clean[clean.length - 1].close;

  // Interpretasi volatilitas
  let interpretation = "⚪ Volatilitas normal";

  if (atr >= lastPrice * 0.01) {
    interpretation = "🔴 Volatilitas sangat tinggi (resiko besar)";
  } else if (atr >= lastPrice * 0.006) {
    interpretation = "🟠 Volatilitas tinggi";
  } else if (atr <= lastPrice * 0.002) {
    interpretation = "🟢 Volatilitas rendah / market tenang";
  }

  return {
    value: atr,
    interpretation,
  };
}

module.exports = { calculateATR };
