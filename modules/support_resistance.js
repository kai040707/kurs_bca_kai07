// ======================================================================
// modules/support_resistance.js — UNIVERSAL VERSION (Windows + Linux)
// ======================================================================

// Helper aman untuk angka
function numSafe(v) {
  const n = Number(v);
  return isNaN(n) ? null : n;
}

// Safe average
function avgSafe(arr) {
  const clean = arr.filter(v => v !== null && !isNaN(v));
  if (!clean.length) return null;
  return clean.reduce((a, b) => a + b, 0) / clean.length;
}

// ======================================================================
// SUPPORT & RESISTANCE — UNIVERSAL
// ======================================================================
function calculateSupportResistance(values, sensitivity = 3) {
  // Validasi data
  if (!Array.isArray(values)) return null;

  const clean = values.map(numSafe).filter(v => v !== null);

  if (clean.length < sensitivity * 2 + 1) return null;

  const supports = [];
  const resistances = [];

  for (let i = sensitivity; i < clean.length - sensitivity; i++) {
    const current = clean[i];
    if (current === null) continue;

    const window = clean.slice(i - sensitivity, i + sensitivity + 1);

    // Pastikan window aman
    const win = window.filter(v => v !== null);
    if (!win.length) continue;

    const minVal = Math.min(...win);
    const maxVal = Math.max(...win);

    const isSupport = current === minVal;
    const isResistance = current === maxVal;

    if (isSupport) supports.push(current);
    if (isResistance) resistances.push(current);
  }

  const avgSupport = avgSafe(supports);
  const avgResistance = avgSafe(resistances);

  return {
    supports: supports.map(v => Number(v.toFixed(4))),
    resistances: resistances.map(v => Number(v.toFixed(4))),
    avgSupport: avgSupport !== null ? Number(avgSupport.toFixed(4)) : null,
    avgResistance: avgResistance !== null ? Number(avgResistance.toFixed(4)) : null
  };
}

// ======================================================================
// INTERPRETASI — UNIVERSAL
// ======================================================================
function interpretSR(latest, sr) {
  const last = numSafe(latest);
  if (last === null) return "⚪ Data tidak valid.";

  if (!sr || sr.avgSupport === null || sr.avgResistance === null)
    return "⚪ Data tidak cukup untuk analisis.";

  if (last <= sr.avgSupport)
    return "🟢 Harga mendekati SUPPORT — potensi rebound (BUY).";

  if (last >= sr.avgResistance)
    return "🔴 Harga mendekati RESISTANCE — potensi reversal (SELL).";

  return "⚪ Harga di tengah zona — netral.";
}

module.exports = { calculateSupportResistance, interpretSR };
