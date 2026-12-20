import { chromium } from "playwright";

import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage();
const base = "http://localhost:4188";
p.setDefaultTimeout(4000);
const issues = [];
p.on("pageerror", (err) => issues.push(err.message));
p.on("console", (m) => {
  if (m.type() === "error") issues.push(m.text());
});
p.on("request", (r) => {
  if (r.method() !== "GET" || !r.url().startsWith(base)) issues.push(r.url());
});
const $ = (q) => p.locator(q).first();
const shot = async (name, w) =>
  p.screenshot({ path: name + ".jpg", quality: 90 });
try {
  for (const path of [
    "/",
    "/services",
    "/about",
    "/masters",
    "/gallery",
    "/contacts",
    "/booking",
  ]) {
    await p.goto(base + path);
    await $(path === "/booking" ? "form" : "h1").waitFor();
    const brand = "ÉLAN BEAUTY STUDIO";
    assert.ok((await p.title()).includes(brand));
    assert.equal(
      await $('meta[property="og:title"]').getAttribute("content"),
      await p.title(),
    );
    for (const selector of ["header .logo", "footer .logo"])
      assert.equal(await $(selector).textContent(), brand);
    if (path === "/")
      assert.ok((await $(".opening-copy small").textContent()).includes(brand));
    for (const width of [1440, 1920, 1024, 768, 430, 390, 375, 320]) {
      await p.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
      await p.evaluate(() => document.fonts.ready);
      if (path === "/" && [1440, 390].includes(width)) {
        await p.waitForTimeout(1900);
        await shot("preview" + width, Math.min(width, 1000));
      }
      const overflow = await p.evaluate(() =>
        Math.max(
          ...[
            document.documentElement,
            ...document.querySelectorAll("dialog,form"),
          ].map((e) => e.scrollWidth - e.clientWidth),
        ),
      );
      assert.equal(await p.locator("h1").count(), 1);
      if (overflow > 1) issues.push([path, width, overflow]);
    }
    console.log(path, await p.title());
  }
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
