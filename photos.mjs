import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://localhost:4188";
const errors = [];
try {
  for (const width of [1440, 390]) {
    const mobile = width === 390;
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    });
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (!r.ok() && r.status() !== 304) errors.push(r.url());
    });
    p.setDefaultTimeout(4500);
    for (const route of [
      "/",
      "/services",
      "/masters",
      "/gallery",
      "/about",
      "/contacts",
    ]) {
      await p.goto(base + route);
      await p.locator("h1").waitFor();
      await p.evaluate(() => document.fonts.ready);
      await p.mouse.wheel(0, 200);
      await p.waitForTimeout(450);
      assert.ok(await p.evaluate(() => scrollY > 0), route);
      await p.evaluate(async () => {
        for (const img of document.images) img.loading = "eager";
        await Promise.all([...document.images].map((img) => img.decode()));
      });
      if (route === "/") {
        await p.waitForFunction(
          () => !document.documentElement.classList.contains("lenis-scrolling"),
        );
        for (const [i, item] of (await p.locator(".choice").all()).entries()) {
          if (mobile) {
            await item.tap();
            await p.waitForTimeout(1000);
          } else await item.hover();
          await p.waitForFunction(
            (i) =>
              document
                .querySelectorAll(".choice")
                [i].getAttribute("aria-pressed") === "true",
            i,
          );
          await p
            .locator(mobile ? ".mobile-detail img" : ".service-image .show img")
            .evaluate((img) => img.decode());
          assert.match(
            await p.locator(".selection:visible").innerText(),
            /BYN/,
          );
        }
        assert.equal(await p.locator(".portraits img").count(), 4);
        if (mobile)
          assert.equal(
            await p
              .locator(".visit-stage")
              .evaluate((el) => getComputedStyle(el).position),
            "relative",
          );
      }
      if (route === "/gallery" || route === "/") {
        const ids = await p
          .locator(".gallery img")
          .evaluateAll((images) => images.map((img) => img.src));
        assert.equal(ids.length, route === "/gallery" ? 11 : 3);
        assert.equal(new Set(ids).size, ids.length);
      }
      if (route === "/gallery" || route === "/services") {
        for (const button of await p.locator(".filters button").all()) {
          await button.click();
          await p
            .locator("main img")
            .evaluateAll((imgs) =>
              Promise.all(imgs.map((img) => img.decode())),
            );
          if (route === "/gallery") {
            const items = p.locator(".gallery button");
            assert.ok((await items.count()) > 0);
            await items.last().click();
            await p.locator(".lightbox img").evaluate((img) => img.decode());
            await p.keyboard.press("Escape");
            await p.locator("dialog").waitFor({ state: "detached" });
          }
        }
      }
      console.log(width, route, "ok");
    }
    if (!mobile) {
      const files = readdirSync("public").filter((f) => f.endsWith(".webp"));
      for (const f of files)
        await p.evaluate(async (f) => {
          const img = new Image();
          img.src = "/" + f;
          await img.decode();
        }, f);
      console.log(files.length, "WebP decoded");
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
