import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://fonts.googleapis.com/**", route => route.abort());
  await page.goto("/about.html");
});

test("About fits narrow and desktop windows and links to current features and docs", async ({ page }) => {
  const html = page.locator("html");
  await expect(page.locator("#features .stage")).toHaveCount(10);
  await expect(page.locator(".mood-btn")).toHaveCount(7);
  const links = await page.locator("a").evaluateAll(anchors => anchors.map(a => a.getAttribute("href")));
  for (const href of links) {
    if (href.startsWith("#")) await expect(page.locator(href)).toHaveCount(1);
    if (href.includes("/blob/main/")) expect(existsSync(href.split("/blob/main/")[1])).toBe(true);
  }
  for (const lang of ["en", "th"]) {
    if (lang === "th") await page.locator("#langToggle").click();
    await expect(html).toHaveAttribute("lang", lang);
    for (const width of [320, 360, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await html.evaluate(el => el.scrollWidth), lang + " at " + width).toBeLessThanOrEqual(width);
    }
  }
  await expect(page.locator("#current h2")).toContainText("เครื่องมือ");
  await expect(page.locator("#current")).toContainText("MyMemory");
  await page.locator("#themeToggle").click();
  await page.reload();
  await expect(html).toHaveAttribute("lang", "th");
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("About keeps only the latest scenario and translates active demos", async ({ page }) => {
  await page.clock.install();
  await page.locator('[data-scenario="2"]').click();
  await page.locator('[data-scenario="0"]').click();
  await page.clock.runFor(3000);
  await expect(page.locator("#aiResult")).toContainText("Analyzed by OpenAI");
  await expect(page.locator("[data-node].down")).toHaveCount(0);
  await expect(page.locator("[data-node].trying")).toHaveCount(0);
  await page.locator('[data-mood="Worried"]').click();
  await page.locator("#breatheToggle").click();
  await page.locator("#langToggle").click();
  await expect(page.locator("#aiResult")).toContainText("วิเคราะห์ด้วย OpenAI");
  await expect(page.locator("#moodMsg")).toContainText("กังวล");
  await expect(page.locator("#breathePhase")).toHaveText("หายใจเข้า");
  await page.clock.runFor(4100);
  await expect(page.locator("#breathePhase")).toHaveText("กลั้น");
  await page.locator("#breatheToggle").click();
  await expect(page.locator("#breathePhase")).toHaveText("เริ่ม");
  const headers = page.locator(".acc-head");
  await headers.nth(0).click();
  await expect(headers.nth(0)).toHaveAttribute("aria-expanded", "true");
  await headers.nth(1).click();
  await expect(headers.nth(0)).toHaveAttribute("aria-expanded", "false");
  await expect(headers.nth(1)).toHaveAttribute("aria-expanded", "true");
});
