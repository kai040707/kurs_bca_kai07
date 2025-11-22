// ======================================================================
// adx.js — UNIVERSAL VERSION (Windows + Linux + Railway SAFE)
// TRUE ADX by Wilder (DI+, DI-, TR smoothing)
// ======================================================================

// Helper angka aman
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// ======================================================================
// prices = array of OHLC: [{open, high, low, close}, ...]
// ======================================================================
function calculateADX(prices, period = 14) {
  if (!Array.isArray(prices) || prices.length < period + 1) {
    return {
      value: null,
      signal: "⚪ Data tidak cukup"
    };
  }

  // Sanitasi OHLC
  const clean = prices
    .map(p => ({
      open: numSafe(p.open),
      high: numSafe(p.high),
      low: numSafe(p.low),
      close: numSafe(p.close),
    }))
    .filter(p =>
      p.open !== null &&
      p.high !== null &&
      p.low !== null &&
      p.close !== null
    );

  if (clean.length < period + 1) {
    return { value: null, signal: "⚪ Data OHLC tidak valid" };
  }

  const n = clean.length;

  const trArr = [];
  const plusDM = [];
  const minusDM = [];

  // ======================================================================
  // 1️⃣ Hitung TRUE RANGE & Directional Movement
  // ======================================================================
  for (let i = 1; i < n; i++) {
    const prev = clean[i - 1];
    const curr = clean[i];

    const high = curr.high;
    const low = curr.low;
    const prevClose = prev.close;

    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(prevClose - low)
    );

    const upMove = curr.high - prev.high;
    const downMove = prev.low - curr.low;

    plusDM.push(upMove > downMove && upMove > 0 ? upMove : 0);
    minusDM.push(downMove > upMove && downMove > 0 ? downMove : 0);
    trArr.push(tr);
  }

  // ======================================================================
  // 2️⃣ Wilder smoothing TR14, +DM14, -DM14
  // ======================================================================
  let tr14 = trArr.slice(0, period).reduce((a, b) => a + b, 0);
  let plusDM14 = plusDM.slice(0, period).reduce((a, b) => a + b, 0);
  let minusDM14 = minusDM.slice(0, period).reduce((a, b) => a + b, 0);

  // ======================================================================
  // 3️⃣ Hitung DI+ dan DI- serta DX
  // ======================================================================
  const dxs = [];

  function calcDX(trVal, plusVal, minusVal) {
    if (trVal <= 0) return 0;

    const plusDI = (plusVal / trVal) * 100;
    const minusDI = (minusVal / trVal) * 100;

    if (!isFinite(plusDI) || !isFinite(minusDI)) return 0;
    if (plusDI + minusDI <= 0) return 0;

    return (Math.abs(plusDI - minusDI) / (plusDI + minusDI)) * 100;
  }

  dxs.push(calcDX(tr14, plusDM14, minusDM14));

  // ======================================================================
  // 4️⃣ Lanjut smoothing sampai selesai
  // ======================================================================
  for (let i = period; i < trArr.length; i++) {
    tr14 = tr14 - trArr[i - period] + trArr[i];
    plusDM14 = plusDM14 - plusDM[i - period] + plusDM[i];
    minusDM14 = minusDM14 - minusDM[i - period] + minusDM[i];

    dxs.push(calcDX(tr14, plusDM14, minusDM14));
  }

  if (dxs.length < period) {
    return { value: null, signal: "⚪ Data kurang untuk ADX" };
  }

  // ======================================================================
  // 5️⃣ Wilder smoothing ADX
  // ======================================================================
  let adx = dxs.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < dxs.length; i++) {
    adx = ((adx * (period - 1)) + dxs[i]) / period;
  }

  const value = Number(adx.toFixed(2));

  // ======================================================================
  // 6️⃣ Interpretasi Universal
  // ======================================================================
  let signal = "⚪ Sideways / Lemah";

  if (value >= 25) signal = "🟢 Tren Kuat (ADX ≥ 25)";
  else if (value < 20) signal = "🔴 Tidak Ada Tren Jelas (ADX < 20)";

  return { value, signal };
}

module.exports = { calculateADX };
