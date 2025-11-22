// =======================================================
// TOP BUY INDICATOR API — FINAL WORKING VERSION
// =======================================================

const router = require("express").Router();
const { getTopBuy } = require("./top_buy");

router.get("/top-buy-indicator", async (req, res) => {
  try {
    const list = await getTopBuy();
    if (!list || !list.length) {
      return res.json({ error: "No data" });
    }

    // Ambil ranking #1
    const best = list[0];

    res.json({
      mata_uang: best.code,
      beli: best.beliNow,
      low30: best.low30,
      ratio: best.ratio
    });

  } catch (err) {
    console.error(err);
    res.json({ error: "indicator error" });
  }
});

module.exports = router;
