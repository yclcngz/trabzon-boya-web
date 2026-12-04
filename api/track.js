const { getRedisConfig, redisPipeline, getTodayTR } = require("./_lib");

const VALID_TYPES = new Set(["visit", "whatsapp", "call", "quote"]);
const VALID_SOURCES = new Set(["google", "social", "direct", "other"]);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false });
  }

  const ua = String(req.headers["user-agent"] || "").toLowerCase();
  if (/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp/i.test(ua)) {
    return res.status(200).json({ ok: true, skipped: "bot" });
  }

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  } catch {
    return res.status(400).json({ ok: false });
  }

  const type = String(body.type || "");
  if (!VALID_TYPES.has(type)) {
    return res.status(400).json({ ok: false });
  }

  if (!getRedisConfig()) {
    return res.status(200).json({ ok: true, storage: false });
  }

  const today = getTodayTR();
  const dayKey = `mk:day:${today}`;
  const cmds = [
    ["HINCRBY", dayKey, type, 1],
    ["HINCRBY", "mk:totals", type, 1],
    ["EXPIRE", dayKey, 90 * 86400],
  ];

  if (type === "visit") {
    const src = VALID_SOURCES.has(body.source) ? body.source : "direct";
    cmds.push(["HINCRBY", dayKey, `src_${src}`, 1]);
    cmds.push(["HINCRBY", "mk:totals", `src_${src}`, 1]);
  }

  if (type === "quote" && body.detail) {
    const clean = String(body.detail).slice(0, 80).trim();
    if (clean) {
      cmds.push(["HINCRBY", "mk:quotes", clean, 1]);
    }
  }

  try {
    await redisPipeline(cmds);
    return res.status(200).json({ ok: true, storage: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
