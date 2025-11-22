// ======================================================================
// rsi.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// RSI dengan Wilder's Smoothing + Proteksi Anti NaN/Crash
// ======================================================================

// Helper universal angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

function calculateRSI(prices, period = 14) {
  // Validasi input
  if (!Array.isArray(prices)) return null;

  // Bersihkan nilai NaN/null
  const clean = prices
    .map(numSafe)
    .filter(v => v !== null);

  // Minimal data
  if (clean.length < period + 1) return null;

  // Hitung perubahan harga
  const changes = [];
  for (let i = 1; i < clean.length; i++) {
    changes.push(clean[i] - clean[i - 1]);
  }

  if (changes.length < period) return null;

  // =============================
  // 1️⃣ Inisiasi average gain/loss
  // =============================
  let gainSum = 0;
  let lossSum = 0;

  for (let i = 0; i < period; i++) {
    const c = changes[i];
    if (c > 0) gainSum += c;
    else lossSum -= c; // loss ditambah positif
  }

  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;

  // =============================
  // 2️⃣ Wilder's smoothing
  // =============================
  for (let i = period; i < changes.length; i++) {
    const c = changes[i];
    const gain = c > 0 ? c : 0;
    const loss = c < 0 ? -c : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  // =============================
  // 3️⃣ Penanganan kasus ekstrem
  // =============================
  if (avgLoss === 0 && avgGain === 0) return 50; // harga stagnan total
  if (avgLoss === 0) return 100;                 // tidak pernah turun
  if (avgGain === 0) return 0;                   // tidak pernah naik

  // =============================
  // 4️⃣ Hitung RSI aman
  // =============================
  const rs = avgGain / avgLoss;

  if (isNaN(rs) || !isFinite(rs)) return 50;

  const rsi = 100 - 100 / (1 + rs);

  if (isNaN(rsi) || !isFinite(rsi)) return 50;

  return Number(rsi.toFixed(2));
}

module.exports = calculateRSI;
