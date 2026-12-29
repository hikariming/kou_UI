import assert from "node:assert/strict";
import test from "node:test";
import { addTags, findMentions, mentionAt, splitTags } from "../dist/index.js";

test("a mention is found only while it is being typed", () => {
  assert.deepEqual(mentionAt("请 @陈", 4), { start: 2, query: "陈" });
  assert.deepEqual(mentionAt("请@", 2), { start: 1, query: "" });
  assert.equal(mentionAt("a@b.com", 7), null);
  assert.equal(mentionAt("@陈立 好", 5), null);
  assert.equal(mentionAt("@陈立", 0), null);
});

test("mentions in a text give the longest matching name once", () => {
  const people = [{ value: "1", label: "Anna" }, { value: "2", label: "Anna Lee" }, { value: "3", label: "陈立" }];
  assert.deepEqual(findMentions("@Anna Lee and @陈立，@陈立", people), ["2", "3"]);
  assert.deepEqual(findMentions("@Annabel x@Anna", people), []);
});

test("tags are split, kept unique and checked", () => {
  assert.deepEqual(splitTags(" a, b，c\n\nd ;"), ["a", "b", "c", "d"]);
  assert.deepEqual(addTags(["a"], ["a", "b", "c"], { max: 2 }), { tags: ["a", "b"], rejected: ["c"] });
  assert.deepEqual(addTags([], ["x", "12"], { validate: (tag) => /^\d+$/.test(tag) }), { tags: ["12"], rejected: ["x"] });
});
