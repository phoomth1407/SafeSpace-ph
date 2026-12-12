// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { collectBindings, demo, messages, meta, text } from "../public/about-i18n.js";

test("About text and accessibility labels are keyed and match the English fallback", () => {
  const source = readFileSync("public/about.html", "utf8");
  const doc = new DOMParser().parseFromString(source, "text/html");
  const keyed = new Set();
  for (const { node, key } of collectBindings(doc.body)) {
    expect(messages[key]?.en, key).toBe(node?.nodeValue.trim());
    expect(messages[key].th.trim(), key).toBeTruthy();
    keyed.add(node);
  }
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest("script, style, pre, code")) continue;
    if (/[a-z]{2}|[ก-๙]/i.test(node.nodeValue)) expect(keyed.has(node), node.nodeValue).toBe(true);
  }
  for (const element of doc.querySelectorAll("[aria-label], [placeholder], [title]")) {
    for (const attr of element.attributes) {
      if (["aria-label", "placeholder", "title"].includes(attr.name)) expect(keyed.has(attr), attr.value).toBe(true);
    }
  }
});

test("About demos and metadata provide matching language choices and placeholders", () => {
  function check(obj) {
    if (!obj || typeof obj !== "object") return;
    if ("en" in obj || "th" in obj) {
      expect(obj.en).toBeDefined();
      expect(obj.th).toBeDefined();
      if (typeof obj.en === "string") {
        expect(obj.th.match(/\{\w+\}/g)?.sort()).toEqual(obj.en.match(/\{\w+\}/g)?.sort());
      } else if (!Array.isArray(obj.en)) expect(Object.keys(obj.th).sort()).toEqual(Object.keys(obj.en).sort());
    }
    Object.values(obj).forEach(check);
  }
  check({ messages, demo, meta });
  expect(text("ground.step", "th", { step: 2, count: 5 })).toBe("ขั้นที่ 2 จาก 5");
});
