const { verifyRequest, getRedisConfig, redisPipeline, getPastDatesTR } = require("./_lib");

function arrToObj(arr) {
  const obj = {};
  if (!Array.isArray(arr)) return obj;
  for (let i = 0; i < arr.length; i += 2) {
    obj[arr[i]] = Number(arr[i + 1]) || 0;
  }
  return obj;
}

module.exports = async function handler(req, res) {
  const user = verifyRequest(req);
  if (!user) {
    return res.status(401).json({ ok: false, error: "Giriş gerekli." });
  }

  const hasRedis = Boolean(getRedisConfig());
  const dates = getPastDatesTR(7);

  if (!hasRedis) {
    return res.status(200).json({
      ok: true,
      user,
      storageReady: false,
      today: { visit: 0, whatsapp: 0, call: 0, quote: 0, src_google: 0, src_social: 0, src_direct: 0, src_other: 0 },
      totals: { visit: 0, whatsapp: 0, call: 0, quote: 0, src_google: 0, src_social: 0, src_direct: 0, src_other: 0 },
      days: dates.map((d) => ({ date: d, visit: 0, whatsapp: 0, call: 0, src_google: 0 })),
      topQuotes: [],
    });
  }

  try {
    const cmds = [["HGETALL", "mk:totals"], ["HGETALL", "mk:quotes"]];
    for (const d of dates) {
      cmds.push(["HGETALL", `mk:day:${d}`]);
    }

    const results = await redisPipeline(cmds);
    const totals = arrToObj(results[0]?.result);
    const quotesObj = arrToObj(results[1]?.result);

    const days = dates.map((d, idx) => {
      const data = arrToObj(results[idx + 2]?.result);
      return {
        date: d,
        visit: data.visit || 0,
        whatsapp: data.whatsapp || 0,
        call: data.call || 0,
        src_google: data.src_google || 0,
        src_social: data.src_social || 0,
        src_direct: data.src_direct || 0,
        src_other: data.src_other || 0,
      };
    });

    const topQuotes = Object.entries(quotesObj)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, count]) => ({ label, count }));

    return res.status(200).json({
      ok: true,
      user,
      storageReady: true,
      today: days[0],
      totals,
      days,
      topQuotes,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
