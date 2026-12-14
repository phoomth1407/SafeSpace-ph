import { test, expect } from "@playwright/test";

async function openSounds(page, lang = "en") {
  await page.addInitScript(language => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", language);
    localStorage.setItem("safespace_graphics_quality", "high");
  }, lang);
  await page.goto("/");
  await page.getByRole("button", { name: "SafeSpace Sounds", exact: true }).click();
}

test("the lake shares the mix, requests fullscreen, and returns to the existing player", async ({ page }) => {
  await openSounds(page);
  const launch = page.getByRole("button", { name: /Enter Moonlit Lake/ });
  await page.getByRole("button", { name: "Rainy Cabin" }).click();
  await launch.click();
  const lake = page.getByRole("dialog", { name: "Moonlit Lake" });
  await expect(lake).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await expect.poll(() => lake.evaluate(view =>
    view.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))
  )).toBe(true);
  const rain = lake.getByRole("slider", { name: "Rain" });
  await expect(rain).toHaveValue("0.35");
  await rain.press("Home");
  await expect(rain).toHaveValue("0");
  const quality = lake.getByRole("combobox");
  await quality.selectOption("low");
  await expect(lake.locator("canvas")).toHaveAttribute("data-quality", "low");
  await expect.poll(() => lake.locator("canvas").evaluate(el => el.width * el.height)).toBeLessThan(481000);
  await lake.getByRole("button", { name: /Mute sound/ }).click();
  await expect(lake.getByRole("slider", { name: "Master volume" })).toHaveValue("0");
  await lake.getByRole("button", { name: "Unmute" }).click();
  await lake.getByRole("button", { name: /Hide controls/ }).click();
  await lake.getByRole("button", { name: "Show controls" }).click();
  await lake.getByRole("button", { name: "Exit" }).click();
  await expect(launch).toBeFocused();
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  await expect(page.getByRole("slider", { name: "Rain" })).toHaveValue("0");
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await launch.press("Enter");
  await expect(lake).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(launch).toBeFocused();
});

test("the Thai mobile lake works without fullscreen and returns to silence", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new Error("blocked"));
  });
  await openSounds(page, "th");
  const launch = page.getByRole("button", { name: /ไปที่ทะเลสาบ/ });
  await launch.click();
  const lake = page.getByRole("dialog", { name: "ทะเลสาบใต้แสงจันทร์" });
  await expect(lake).toBeVisible();
  await expect(lake.getByRole("slider")).toHaveCount(0);
  await lake.getByRole("button", { name: "ปรับเสียง" }).click();
  await expect(lake.getByRole("slider")).toHaveCount(7);
  await page.setViewportSize({ width: 780, height: 360 });
  await lake.getByRole("slider", { name: "ฝน" }).press("End");
  await lake.getByRole("button", { name: "ออก", exact: true }).click();
  await expect(launch).toBeFocused();
  await expect(page.getByRole("button", { name: "เล่น", exact: true })).toBeVisible();
  await expect(page.getByRole("slider", { name: "ฝน" })).toHaveValue("1");
});

test("reduced motion renders a still for each sound and zero removes its effect", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 650, height: 440 });
  await openSounds(page);
  await page.getByRole("button", { name: /Enter Moonlit Lake/ }).click();
  const lake = page.getByRole("dialog", { name: "Moonlit Lake" });
  await lake.getByRole("button", { name: "Mix sounds" }).click();
  const canvas = lake.locator("canvas");
  const signature = () => canvas.evaluate(el => {
    const context = el.getContext("2d");
    const pixels = context.getImageData(0, 0, el.width, el.height).data;
    let sum = 0;
    for (let i = 0; i < pixels.length; i += 4) sum += pixels[i] + pixels[i+1] + pixels[i+2];
    return sum;
  });
  await expect.poll(signature).toBeGreaterThan(0);
  await lake.getByRole("slider", { name: "Rain" }).press("Home");
  await canvas.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const still = await signature();
  for (const name of ["Rain", "Ocean", "Forest Breeze", "Fireplace", "Soft Resonance", "Lo-Fi"]) {
    const control = lake.getByRole("slider", { name });
    await control.press("End");
    await expect.poll(signature).not.toBe(still);
    await control.press("Home");
    await expect.poll(signature).toBe(still);
  }
});

test("the cabin and lake share playback and levels while changing perspective", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSounds(page);
  await page.getByRole("button", { name: /Enter Moonlit Lake/ }).click();
  const view = page.getByRole("dialog");
  const canvas = view.locator("canvas");
  const warmBench = () => canvas.evaluate(el => {
    const ctx = el.getContext("2d");
    // The same region contains dark blue water outdoors and the warm bench inside.
    const patch = ctx.getImageData(el.width * .39, el.height * .73, 20, 20).data;
    let warmth = 0;
    for (let i = 0; i < patch.length; i += 4) warmth += patch[i] - patch[i + 2];
    return warmth / 400 > 35;
  });
  const enter = view.getByRole("button", { name: "Enter cabin" });
  await enter.hover();
  await expect(enter).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await enter.click();
  await expect.poll(warmBench).toBe(true);
  await view.getByRole("button", { name: /Hide controls/ }).click();
  const reveal = view.getByRole("button", { name: "Show controls" });
  await reveal.hover();
  await expect(reveal).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await reveal.click();
  await expect(view.getByRole("button", { name: "Pause" })).toBeVisible();
  await view.getByRole("button", { name: "Mix sounds" }).click();
  await view.getByRole("slider", { name: "Rain" }).press("Home");
  await view.getByRole("button", { name: "Back to lake" }).press("Enter");
  await expect.poll(warmBench).toBe(false);
  await expect(enter).toBeFocused();
  await view.getByRole("button", { name: "Mix sounds" }).click();
  await expect(view.getByRole("slider", { name: "Rain" })).toHaveValue("0");
  await enter.press("Space");
  await expect.poll(warmBench).toBe(true);
  await page.keyboard.press("Escape");
  await expect(view).toHaveCount(0);
});

test("a Thai phone can start indoors without loading an outdoor scene", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Chromium cannot resize a native fullscreen window via the automation protocol.
  // Exercise rotation in the viewport fallback. Native fullscreen is covered above.
  await page.addInitScript(() => {
    Object.defineProperty(document, "fullscreenEnabled", { value: false });
  });
  await openSounds(page, "th");
  const launch = page.getByRole("button", { name: "เริ่มจากในกระท่อม" });
  const art = page.waitForResponse(response => /cabin-tall.*webp/.test(response.url()));
  await launch.click();
  expect((await art).ok()).toBe(true);
  const view = page.getByRole("dialog", { name: "ในกระท่อม" });
  await expect(view.getByRole("button", { name: "กลับไปริมทะเลสาบ" })).toBeVisible();
  const wideArt = page.waitForResponse(response => /cabin-(?!tall).*webp/.test(response.url()));
  await page.setViewportSize({ width: 844, height: 390 });
  expect((await wideArt).ok()).toBe(true);
  await expect(view.locator("canvas")).toHaveAttribute("data-view", "cabin");
  await view.getByRole("button", { name: "ออก", exact: true }).click();
  await expect(launch).toBeFocused();
});

test("cabin scenery loses detail with heavier rain and clears at zero", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSounds(page);
  await page.getByRole("button", { name: "Start inside the cabin" }).click();
  const view = page.getByRole("dialog");
  await view.getByRole("button", { name: "Mix sounds" }).click();
  const rain = view.getByRole("slider", { name: "Rain" });
  const detail = () => view.locator("canvas").evaluate(el => {
    // Measure edge contrast over the mountains, normalized for the rain tint.
    const w = Math.floor(el.width * .4);
    const pixels = el.getContext("2d").getImageData(el.width * .3, el.height * .22, w, el.height * .22).data;
    let edges = 0, brightness = 0;
    for (let i = 1 + w * 4; i < pixels.length; i += 4) {
      edges += Math.abs(pixels[i] - pixels[i - w * 4]);
      brightness += pixels[i];
    }
    return edges / brightness;
  });
  await rain.fill("0");
  await expect.poll(detail).toBeGreaterThan(0);
  const dry = await detail();
  await rain.fill("0.25");
  await expect.poll(detail).toBeLessThan(dry * .9);
  const light = await detail();
  await rain.fill("1");
  await expect.poll(detail).toBeLessThan(light * .8);
  await rain.fill("0");
  await expect.poll(detail).toBe(dry);
});
