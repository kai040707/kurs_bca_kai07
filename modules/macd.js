// ======================================================================
// macd.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// MACD klasik (12, 26, 9) dengan sanitasi penuh & anti-NaN
// ======================================================================

// ========== Helper angka aman ==========
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// ========== EMA aman ==========
function emaSeries(values, period) {
  if (!Array.isArray(values) || values.length === 0) return [];

  // Sanitasi nilai input
  const clean = values.map(numSafe);

  // Seed awal aman (ambil angka pertama yang valid)
  let seed = clean.find(v => v !== null);
  if (seed === undefined) return [];

  const k = 2 / (period + 1);
  const emaArr = [];
  let ema = seed;

  for (let i = 0; i < clean.length; i++) {
    const price = clean[i] !== null ? clean[i] : ema; // fallback
    ema = i === 0 ? price : price * k + ema * (1 - k);
    if (!isFinite(ema)) ema = price || 0;
    emaArr.push(ema);
  }

  return emaArr;
}

// ======================================================================
// MACD UNIVERSAL (Anti-NaN, Anti-Crash)
// ======================================================================
function calculateMACD(values, shortPeriod = 12, longPeriod = 26, signalPeriod = 9) {
  if (!Array.isArray(values) || values.length < longPeriod + signalPeriod) {
    return {
      macd: null,
      signal: null,
      histogram: null,
      interpretation: "⚪ Data tidak cukup"
    };
  }

  const clean = values.map(numSafe);
  if (clean.filter(v => v !== null).length < longPeriod + 1) {
    return {
      macd: null,
      signal: null,
      histogram: null,
      interpretation: "⚪ Data tidak valid"
    };
  }

  const emaShort = emaSeries(clean, shortPeriod);
  const emaLong = emaSeries(clean, longPeriod);

  const macdLine = emaShort.map((v, i) => {
    const long = emaLong[i];
    const val = v - long;
    return isFinite(val) ? val : 0;
  });

  const signalLine = emaSeries(macdLine, signalPeriod);

  const lastIdx = macdLine.length - 1;

  const lastMACD = macdLine[lastIdx] ?? 0;
  const lastSignal = signalLine[lastIdx] ?? 0;

  let hist = lastMACD - lastSignal;
  if (!isFinite(hist)) hist = 0;

  // Interpretasi universal
  let interpretation = "⚪ Netral";

  if (lastMACD > lastSignal) interpretation = "🟢 BUY (Bullish crossover)";
  else if (lastMACD < lastSignal) interpretation = "🔴 SELL (Bearish crossover)";

  return {
    macd: Number(lastMACD.toFixed(4)),
    signal: Number(lastSignal.toFixed(4)),
    histogram: Number(hist.toFixed(4)),
    interpretation
  };
}

module.exports = calculateMACD;
