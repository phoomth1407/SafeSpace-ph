import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
    localStorage.setItem("safespace_graphics_quality", "high");
  });
});

const button = (page, name) => page.getByRole("button", { name, exact: true });

async function release(page, index) {
  await page.goto("/");
  await page.locator('[data-tool-id="thought"]').click();
  await button(page, "Continue").click();
  await page.locator("textarea").fill("A sample thought");
  await button(page, "Continue").click();
  const choice = page.locator(".ritual-options button").nth(index);
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await button(page, "Release this thought").click();
}

for (const [index, mode] of ["wind", "river", "garden", "starlight"].entries()) {
  test(mode + " supports touch-sized playback controls and clears the thought", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 730 });
    await release(page, index);
    const scene = page.locator(".thought-release-scene");
    await expect(scene).toHaveAttribute("data-ritual", mode);
    await expect(scene.locator("canvas")).toBeVisible();
    await button(page, "Pause").click();
    await button(page, "Resume").click();
    await button(page, "Replay").click();
    await button(page, "Skip").click();
    await button(page, "Try another thought").click();
    await button(page, "Continue").click();
    await expect(page.locator("textarea")).toHaveValue("");
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain("A sample thought");
  });
}

test("reduced motion skips straight to a still scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await release(page, 3);
  await expect(page.locator(".thought-release-scene")).toBeVisible();
  await expect(page.locator(".thought-release-scene canvas")).toHaveCount(0);
  await button(page, "Continue").click();
  await expect(button(page, "Finish this pause")).toBeVisible();
});
