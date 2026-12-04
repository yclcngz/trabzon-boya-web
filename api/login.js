const { ADMIN_USER, ADMIN_PASS, signToken, setSessionCookie } = require("./_lib");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Yalnızca POST desteklenir." });
  }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const username = String(body.username || "").trim();
  const password = String(body.password || "");

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = signToken(username);
    setSessionCookie(res, token);
    return res.status(200).json({ ok: true, user: username });
  }

  return res.status(401).json({ ok: false, error: "Kullanıcı adı veya şifre hatalı." });
};
