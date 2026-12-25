import test from "node:test"; import assert from "node:assert/strict"; import { read, label } from "./public/read.js";
test("reads the challenge's JSON, a bare array, or a plain list", () => { for (const t of ['{"data":["A","1"]}', '["A","1"]', "A 1", " A, 1 ", "A;\n1"]) assert.deepEqual(read(t).list, ["A", "1"]); });
test("says what's wrong", () => { assert.match(read("").error, /first/); assert.match(read('{"data":["A"').error, /close/); assert.match(read("{“data”: 1}").error, /straight/); assert.match(read('{"x":1}').error, /data/); assert.match(read("[]").error, /empty/); assert.match(read("a ".repeat(300)).error, /300/); });
test("labels fit on a tile", () => { assert.equal(label("a".repeat(40)).length, 14); assert.equal(label(null), "null"); assert.equal(label(" "), "blank"); });
