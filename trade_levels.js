// trade_levels.js
function calcTradeLevels(low30, high30) {
  const low = Number(low30);
  const high = Number(high30);

  if (!isFinite(low) || !isFinite(high) || high <= low) return null;

  const range = high - low;

  return {
    low30: low,
    high30: high,
    targetBuy: low + range * 0.25,  // zona murah
    targetSell: low + range * 0.80  // zona mahal
  };
}

module.exports = { calcTradeLevels };
