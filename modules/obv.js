// ======================================================================
// obv.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// On-Balance Volume (OBV) with full input sanitizing & anti-NaN
// ======================================================================

// Angka aman universal
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? 0 : n;
}

function calculateOBV(prices, volumes) {
  // Validasi array
  if (
    !Array.isArray(prices) ||
    !Array.isArray(volumes) ||
    prices.length !== volumes.length ||
    prices.length < 2
  ) {
    return { value: 0, interpretation: "⚪ Data tidak valid" };
  }

  // Normalisasi seluruh data
  const cleanPrices = prices.map(numSafe);
  const cleanVolumes = volumes.map(numSafe);

  let obv = 0;
  const obvSeries = [0];

  for (let i = 1; i < cleanPrices.length; i++) {
    const prev = cleanPrices[i - 1];
    const curr = cleanPrices[i];
    const vol = cleanVolumes[i];

    if (curr > prev) obv += vol;
    else if (curr < prev) obv -= vol;
    // jika sama → OBV tidak berubah

    // Hindari overflows
    if (!isFinite(obv)) obv = 0;

    obvSeries.push(obv);
  }

  // =============================
  // Interpretasi 10 titik terakhir
  // =============================
  const lookback = Math.min(10, obvSeries.length - 1);

  const last = obvSeries[obvSeries.length - 1];
  const prev = obvSeries[obvSeries.length - 1 - lookback];

  let recentChange = last - prev;
  if (!isFinite(recentChange)) recentChange = 0;

  let interpretation = "⚪ Volume tidak menunjukkan bias kuat.";

  if (recentChange > 0)
    interpretation = "🟢 OBV naik — volume mendukung tren naik.";
  else if (recentChange < 0)
    interpretation = "🔴 OBV turun — volume mendukung tren turun / melemah.";

  return {
    value: obv,
    interpretation
  };
}

module.exports = { calculateOBV };
