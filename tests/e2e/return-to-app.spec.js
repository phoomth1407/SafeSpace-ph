import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", window.location.hash === "#/missing" ? "th" : "en");
  });
});

test("reloading Resources keeps the reading section and scroll position", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/#/resources");
  await page.getByRole("button", { name: "Next: Self-care & self-therapy" }).click();
  const reading = page.getByRole("heading", { name: "Self-care & self-therapy reading" });
  await expect(reading).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
  await page.reload();
  await expect(reading).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
  await page.goBack();
  await expect(page.getByRole("button", { name: "Next: Self-care & self-therapy" })).toBeVisible();
});

test("refreshing a signed-in session keeps an open Toolkit form", async ({ page, context }) => {
  const storageKey = "sb-nvvttqbqhmwpxzfrjixe-auth-token";
  const id = "00000000-0000-4000-8000-000000000001";
  const user = { id, email: "test@example.test", aud: "authenticated", app_metadata: { provider: "google" }, user_metadata: {} };
  const session = {
    user,
    access_token: "browser-test-only",
    refresh_token: "browser-test-only",
    token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    expires_in: 3600,
  };
  await page.addInitScript(({ storageKey, session }) => {
    localStorage.setItem(storageKey, JSON.stringify(session));
  }, { storageKey, session });
  let profileReads = 0;
  await page.route("https://*.supabase.co/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/auth/v1/user")) return route.fulfill({ json: user });
    if (pathname.endsWith("/rest/v1/users")) {
      profileReads++;
      return route.fulfill({ json: { id, username: "tester" } });
    }
    if (pathname.endsWith("/get_my_private_profile")) return route.fulfill({ json: [{ birth_date: "2000-01-01" }] });
    return route.fulfill({ json: [] });
  });
  await page.goto("/#/toolkit");
  await page.getByRole("button", { name: "Set a gentle goal" }).click();
  const intention = page.getByLabel("My intention");
  await intention.fill("Take a short break");
  await expect.poll(() => profileReads).toBeGreaterThan(0);
  const initialReads = profileReads;

  const otherTab = await context.newPage();
  await otherTab.route("**/session-event-fixture", (route) => route.fulfill({ body: "<title>Session fixture</title>", contentType: "text/html" }));
  await otherTab.goto("/session-event-fixture");
  await page.bringToFront();
  await otherTab.evaluate(({ storageKey, session }) => {
    const channel = new BroadcastChannel(storageKey);
    channel.postMessage({ event: "SIGNED_IN", session });
    channel.postMessage({ event: "TOKEN_REFRESHED", session });
    channel.close();
  }, { storageKey, session });
  await expect(intention).toHaveValue("Take a short break");
  await page.getByRole("button", { name: "Save goal" }).click();
  await expect(page.getByText("Take a short break", { exact: true })).toBeVisible();
  expect(profileReads).toBe(initialReads);
});

test("a missing page links back through the app router in Thai", async ({ page }) => {
  await page.goto("/#/missing");
  await expect(page.getByRole("heading", { name: "ไม่พบหน้านี้" })).toBeVisible();
  const home = page.getByRole("link", { name: "หน้าแรก" });
  await expect(home).toHaveAttribute("href", "#/");
  await home.click();
  await expect(page.locator(".home-page")).toBeVisible();
});

test("language selection and theme still work without local storage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage unavailable", "SecurityError"); },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /English/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".home-page")).toBeVisible();
  await page.getByTitle("Toggle theme").first().click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("a returning visitor can reopen the language screen and switch to Thai", async ({ page }) => {
  await page.goto("/#/language");
  await expect(page.getByRole("button", { name: /English/ })).toHaveAttribute("aria-pressed", "true");
  const thai = page.getByRole("button", { name: /ภาษาไทย/ });
  await thai.press("Enter");
  await expect(thai).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "เข้าใช้งาน", exact: true }).click();
  await expect(page.locator(".home-page")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("safespace_lang"))).toBe("th");
});
