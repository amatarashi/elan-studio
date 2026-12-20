import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";

const base = process.env.STUDIO_URL || "http://localhost:4188/";
const browser = process.env.WEBKIT_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH })
  : await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 720 },
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(/\/5(-md|-sm)?\.webp$/, async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto(base + "services", { waitUntil: "domcontentloaded" });
  await page.locator("main[aria-busy]").waitFor({ state: "attached" });
  for (const selector of ["h1", ".catalog-image img", ".catalog h3"]) {
    assert.equal(
      await page.locator(selector).first().isVisible(),
      false,
      selector,
    );
  }
  release();
  await page.locator(".catalog h3").first().waitFor();
  assert.ok(
    await page
      .locator(".catalog-image img")
      .evaluate((img) => img.complete && img.naturalWidth > 0),
  );
  assert.equal(
    await page
      .locator(".catalog-list")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await page.unrouteAll({ behavior: "wait" });
  console.log("Slow first image and catalog revealed together");
  for (const path of [
    "",
    "services",
    "about",
    "gallery",
    "masters",
    "contacts",
  ]) {
    await page.goto(base + path);
    await page.locator("h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(
        () => !document.documentElement.classList.contains("lenis"),
      ),
    );
    const measure = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll("main section,footer"), (e) =>
          Math.round(e.getBoundingClientRect().top + scrollY),
        ),
      );
    const positions = await measure();
    for (const [y, height] of [
      [250, 765],
      [520, 820],
      [460, 780],
      [300, 720],
      [490, 810],
      [180, 720],
    ]) {
      await page.evaluate((y) => scrollTo(0, y), y);
      await page.setViewportSize({ width: 390, height });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      assert.deepEqual(await measure(), positions, path);
      assert.equal(
        await page.evaluate(
          () => document.querySelector("header").getBoundingClientRect().top,
        ),
        0,
      );
    }
    console.log("Stable layout", path || "/");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
