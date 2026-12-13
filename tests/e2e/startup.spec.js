import { test, expect } from "@playwright/test";

const entry = /\/assets\/index-[^/]+\.js$/;
const missing = { status: 404, contentType: "text/html", body: "Not found" };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("safespace:booted", "1"));
});

test("a stale entry gets one fresh document, retaining the route and preferences", async ({ page }) => {
  let requests = 0;
  await page.addInitScript(() => {
    if (!location.search.includes("ss_retry")) localStorage.setItem("safespace_lang", "en");
  });
  await page.route(entry, route => ++requests === 1 ? route.fulfill(missing) : route.continue());
  await page.goto("/?source=link#/resources", { waitUntil: "commit" });
  await expect(page.getByRole("button", { name: "Next: Self-care & self-therapy" })).toBeVisible();
  await expect(page).toHaveURL(/\/\?source=link#\/resources$/);
  expect(requests).toBe(2);
});

test("persistent failure leaves a working retry link without a reload loop", async ({ page }) => {
  let requests = 0;
  await page.route(entry, route => {
    requests++;
    return route.fulfill(missing);
  });
  await page.goto("/#/", { waitUntil: "commit" });
  const retry = page.getByRole("link", { name: /Try again/ });
  await expect(retry).toBeVisible();
  await expect(page.locator("#ss-start")).toContainText("โหลด SafeSpace ไม่สำเร็จ");
  expect(requests).toBe(2);
  await page.unroute(entry);
  await retry.click();
  await expect(page.getByRole("button", { name: /English/ })).toBeVisible();
  await expect(page).toHaveURL(/\/#\/$/);
});

test("a sign-in callback is never retried automatically", async ({ page }) => {
  await page.route(entry, route => route.fulfill(missing));
  await page.goto("/?code=example", { waitUntil: "commit" });
  await expect(page.getByRole("link", { name: /Try again/ })).toBeVisible();
  await expect(page).toHaveURL(/\?code=example$/);
});

test("first visits have visible content while the language module is pending", async ({ page }) => {
  let release;
  const slow = new Promise(resolve => { release = resolve; });
  await page.route("**/assets/LanguageSelect-*.js", async route => {
    await slow;
    await route.continue();
  });
  await page.goto("/#/", { waitUntil: "domcontentloaded" });
  try {
    await expect(page.getByRole("status").filter({ hasText: "Opening SafeSpace" })).toBeVisible();
    await expect(page.locator("#ss-start")).toHaveCount(0);
  } finally { release(); }
  await expect(page.getByRole("button", { name: /English/ })).toBeVisible();
});

test("a missing first route chunk recovers without discarding the language", async ({ page }) => {
  let requests = 0;
  await page.addInitScript(() => localStorage.setItem("safespace_lang", "en"));
  await page.route("**/assets/Home-*.js", route => ++requests === 1 ? route.fulfill(missing) : route.continue());
  await page.goto("/#/", { waitUntil: "commit" });
  await expect(page.locator(".home-page")).toBeVisible();
  await expect(page).toHaveURL(/\/#\/$/);
  expect(requests).toBe(2);
});
