const http = require("node:http");
const { sort } = require("./sort");

const WHO = { user_id: "22BET10018", email: "akashlakhwan2329@gmail.com", roll_number: "22BET10018" };
const MOST = 100 * 1024;

/** GET /bfhl says it's awake. POST /bfhl sorts { "data": [...] }. */
const server = http.createServer((req, res) => {
  const send = (code, body) => {
    res.writeHead(code, { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", "x-content-type-options": "nosniff" });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };
  const no = (code, error) => send(code, { is_success: false, error });

  const path = new URL(req.url, "http://localhost").pathname.replace(/\/+$/, "") || "/";
  if (req.method === "OPTIONS") return send(204);
  if (path === "/") return send(200, { try: "POST /bfhl with { \"data\": [\"A\", \"1\", \"z\"] }" });
  if (path !== "/bfhl") return no(404, "There is nothing here. Try /bfhl.");
  if (req.method === "GET" || req.method === "HEAD") return send(200, { operation_code: 1 });
  if (req.method !== "POST") return no(405, "Use GET or POST.");

  let size = 0, over = false;
  const parts = [];
  req.on("data", (d) => { size += d.length; if (size > MOST) over = true; else parts.push(d); });
  req.on("end", () => {
    if (over) return no(413, "That's too much at once. Send less than 100 KB.");
    let body;
    try { body = JSON.parse(Buffer.concat(parts).toString("utf8")); } catch { return no(400, "The body isn't valid JSON."); }
    if (!Array.isArray(body?.data) || !body.data.length) return no(400, "Invalid input. 'data' should be a non-empty array.");
    send(200, { is_success: true, ...WHO, ...sort(body.data) });
  });
});

if (require.main === module) { const port = process.env.PORT || 3001; server.listen(port, () => console.log(`Listening on port ${port}`)); }
module.exports = server;
