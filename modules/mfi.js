// ======================================================================
// mfi.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// Money Flow Index (MFI) with anti-NaN, anti-crash, and strict sanitizing
// ======================================================================

// Angka aman universal
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

function calculateMFI(prices, period = 14) {
  // Validasi input
  if (!Array.isArray(prices) || prices.length < period + 1) {
    return { value: null, interpretation: "⚪ Data tidak cukup" };
  }

  // Sanitasi angka
  const clean = prices.map(numSafe).filter(v => v !== null);

  if (clean.length < period + 1) {
    return { value: null, interpretation: "⚪ Data tidak valid" };
  }

  // =======================================================
  // 1️⃣ Hitung pseudo-volume yang aman untuk Railway/Linux
  // =======================================================
  const volume = clean.map((v, i) => {
    if (i === 0) return 1;
    const diff = Math.abs(v - clean[i - 1]);
    return Math.max(1, diff || 1);
  });

  // =======================================================
  // 2️⃣ Hitung Money Flow
  // =======================================================
  let posFlow = 0;
  let negFlow = 0;

  for (let i = clean.length - period; i < clean.length; i++) {
    const price = clean[i];
    const prev = clean[i - 1];

    if (prev === undefined || price === undefined) continue;

    const mf = price * volume[i];

    if (!isFinite(mf)) continue;

    if (price > prev) posFlow += mf;
    else if (price < prev) negFlow += mf;
  }

  // =======================================================
  // 3️⃣ Penanganan kondisi ekstrem
  // =======================================================
  // Market sangat bullish / stagnan → negFlow 0
  if (negFlow === 0) {
    return {
      value: 100,
      interpretation: "🔴 Overbought / tekanan beli dominan"
    };
  }

  // Market sangat bearish / stagnan → posFlow 0
  if (posFlow === 0) {
    return {
      value: 0,
      interpretation: "🟢 Oversold / tekanan jual dominan"
    };
  }

  // =======================================================
  // 4️⃣ Hitung MFI aman cross-platform
  // =======================================================
  const ratio = posFlow / negFlow;

  if (!isFinite(ratio) || ratio < 0) {
    return { value: null, interpretation: "⚪ Data tidak valid" };
  }

  let mfi = 100 - 100 / (1 + ratio);

  if (!isFinite(mfi)) mfi = 50;

  mfi = Number(mfi.toFixed(2));

  // =======================================================
  // 5️⃣ Interpretasi aman
  // =======================================================
  let interpretation = "⚪ Netral";

  if (mfi >= 80) interpretation = "🔴 SELL (Overbought)";
  else if (mfi <= 20) interpretation = "🟢 BUY (Oversold)";

  return { value: mfi, interpretation };
}

module.exports = { calculateMFI };
