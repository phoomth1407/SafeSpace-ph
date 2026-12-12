// Run against npm run preview. Synthetic comparison only, not a phone emulator.
import { chromium } from "@playwright/test";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (let round = 1; round <= 3; round++) {
    for (const quality of (process.argv.slice(2).length ? process.argv.slice(2) : ["auto", "balanced", "low"])) {
      const page = await browser.newPage({
        viewport: { width: 360, height: 780 }, deviceScaleFactor: 2,
        isMobile: true, hasTouch: true,
      });
      const client = await page.context().newCDPSession(page);
      await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.route("**/*", route => route.request().url().startsWith("http://127.0.0.1:4173/") ? route.continue() : route.abort());
      await page.addInitScript(mode => {
        Object.defineProperty(navigator, "deviceMemory", { value: 8 });
        Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
        sessionStorage.setItem("safespace:booted", "1");
        localStorage.setItem("safespace_lang", "en");
        localStorage.setItem("safespace_graphics_quality", mode);
      }, quality);
      await page.goto("http://127.0.0.1:4173/#/");
      await page.waitForSelector(".home-page h1");
      await page.waitForTimeout(1300);
      const sample = await page.evaluate(async () => {
        async function measure(step) {
          let start, previous;
          const gaps = [];
          await new Promise(resolve => {
            function frame(now) {
              start ??= now;
              if (previous) gaps.push(now - previous);
              previous = now;
              const t = (now - start) / 2000;
              step(t);
              if (t < 1) requestAnimationFrame(frame);
              else resolve();
            }
            requestAnimationFrame(frame);
          });
          gaps.sort((a, b) => a - b);
          return { frames: gaps.length, p95ms: Math.round(gaps[Math.floor(.95 * gaps.length)]), over33ms: gaps.filter(g => g > 33.5).length };
        }
        const idle = await measure(() => {});
        const distance = document.documentElement.scrollHeight - innerHeight;
        if (distance <= 0) throw Error("Expected a scrollable home page");
        const scroll = await measure(t => scrollTo({ top: distance * Math.sin(Math.PI * t), behavior: "instant" }));
        const routes = ["#/toolkit", "#/settings", "#/"];
        const transition = await measure(t => {
          const next = routes[Math.floor(t * 3)];
          if (next && location.hash !== next) location.hash = next;
        });
        return { active: document.documentElement.dataset.graphicsQuality, idle, scroll, transition };
      });
      console.log(JSON.stringify({ round, quality, ...sample }));
      await page.context().close();
    }
  }
} finally {
  await browser.close();
}
