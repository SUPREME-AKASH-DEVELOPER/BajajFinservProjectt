const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const server = require("./app"), { sort } = require("./sort");
let url;
test.before(async () => { await new Promise((r) => server.listen(0, r)); url = `http://localhost:${server.address().port}`; });
test.after(() => server.close());
const post = (body, raw) => fetch(`${url}/bfhl`, { method: "POST", headers: { "content-type": "application/json" }, body: raw ?? JSON.stringify(body) });

test("GET /bfhl", async () => assert.deepEqual(await (await fetch(`${url}/bfhl`)).json(), { operation_code: 1 }));
test("sorts a mixed list and signs the answer", async () => {
  const r = await post({ data: ["M", "1", "334", 4, "B", "Z", "a"] });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { is_success: true, user_id: "22BET10018", email: "akashlakhwan2329@gmail.com", roll_number: "22BET10018", numbers: ["1", "334", 4], alphabets: ["M", "B", "Z", "a"], highest_alphabet: ["Z"] });
});
test("case doesn't matter for the highest letter", () => { assert.deepEqual(sort(["A", "C", "z"]).highest_alphabet, ["z"]); assert.deepEqual(sort(["b", "B"]).highest_alphabet, ["b"]); });
test("words, symbols, blanks and nested things are neither", () => assert.deepEqual(sort(["ab", "$", "", " ", null, true, [], {}, "1a", "é"]), { numbers: [], alphabets: [], highest_alphabet: [] }));
test("negative numbers and decimals count", () => assert.deepEqual(sort(["-4", "2.5", ".5", "1e5", "-"]).numbers, ["-4", "2.5", ".5"]));
test("explains bad requests", async () => {
  for (const b of [{}, { data: [] }, { data: "A" }, [], null]) { const r = await post(b); assert.equal(r.status, 400); assert.equal((await r.json()).is_success, false); }
  assert.equal((await post(null, "{oops")).status, 400);
  assert.equal((await post({ data: ["A".repeat(200000)] })).status, 413);
  assert.equal((await fetch(`${url}/other`)).status, 404);
  assert.equal((await fetch(`${url}/bfhl`, { method: "DELETE" })).status, 405);
});
test("other sites may call it", async () => { const r = await fetch(`${url}/bfhl`, { method: "OPTIONS" }); assert.equal(r.status, 204); assert.equal(r.headers.get("access-control-allow-origin"), "*"); });
test("the page sorts by the same rules", async () => {
  const page = path.join(__dirname, "../frontend/public/sort.js");
  const { sort: there } = await import(`data:text/javascript,${encodeURIComponent(fs.readFileSync(page, "utf8"))}`);
  const list = ["M", "1", 4, "b", "Z", "zz", "-2", null, "z", "$", ""]; assert.deepEqual(there(list), sort(list));
});
