import test from "node:test";
import assert from "node:assert/strict";
import { parseJSONLoose } from "../core/llm.mjs";

test("plain json parses", () => {
  assert.deepEqual(parseJSONLoose('{"a":1}'), { a: 1 });
});
test("fenced json parses", () => {
  assert.deepEqual(parseJSONLoose('```json\n{"a":2}\n```'), { a: 2 });
});
test("json wrapped in prose parses", () => {
  assert.deepEqual(parseJSONLoose('Here is the letter:\n{"a":3}\nHope this helps'), { a: 3 });
});
test("truncated json throws instead of returning junk", () => {
  assert.throws(() => parseJSONLoose('{"a": 4, "b": "unterminated'));
});
test("empty output throws", () => {
  assert.throws(() => parseJSONLoose("   "));
});
