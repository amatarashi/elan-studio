import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
p.setDefaultTimeout(4000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.on("response", (r) => {
  if (!r.ok() && r.status() !== 304) errors.push(r.url());
});
const y = () => p.evaluate(() => scrollY);
const go = async (path) => {
  await p.locator('header nav a[href="' + path + '"]').click();
  await p.waitForURL((u) => u.pathname === path);
  await p.waitForFunction(() =>
    document.getAnimations().some((a) => a.animationName === "arrive"),
  );
  assert.equal(await y(), 0);
  await p.waitForTimeout(540);
};
try {
  await p.goto("http://localhost:4188/");
  await p.waitForTimeout(600);
  await p.mouse.wheel(0, 520);
  await p.waitForTimeout(110);
  const midway = await y();
  await p.waitForTimeout(1200);
  console.log("wheel", midway, await y());
  assert.ok(midway > 0 && midway < (await y()));
  await p.mouse.wheel(0, 980);
  await p.waitForFunction(() => scrollY > 630);
  await p.mouse.wheel(0, -120);
  await p.waitForFunction(() =>
    document.documentElement.classList.contains("lenis-scrolling"),
  );
  const turningPoint = await y();
  await p.waitForTimeout(170);
  assert.ok(
    (await y()) < turningPoint,
    "Wheel reversal should cancel forward momentum",
  );
  for (const path of [
    "/services",
    "/services",
    "/services",
    "/about",
    "/masters",
    "/gallery",
    "/contacts",
  ]) {
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForFunction(
      () => scrollY + innerHeight >= document.documentElement.scrollHeight - 1,
    );
    await go(path);
    await p.mouse.wheel(0, 400);
    await p.waitForFunction(() => scrollY > 0);
    await go("/");
  }
  for (const path of [
    "/services",
    "/about",
    "/masters",
    "/",
    "/about",
    "/services",
    "/",
  ])
    await go(path);
  await p.evaluate(() => window.scrollTo(0, 1510));
  await p.waitForTimeout(150);
  await go("/about");
  await p.evaluate(() => window.scrollTo(0, 600));
  await p.waitForTimeout(140);
  await p.goBack();
  await p.waitForTimeout(680);
  assert.equal(await y(), 1510);
  await p.goForward();
  await p.waitForTimeout(680);
  assert.equal(await y(), 600);
  for (const path of [
    "/gallery",
    "/masters",
    "/contacts",
    "/about",
    "/gallery",
  ]) {
    await p
      .locator('header nav a[href="' + path + '"]')
      .evaluate((a) => a.click());
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(700);
  assert.equal(await y(), 0);
  assert.equal(await p.locator("h1").count(), 1);
  assert.equal(new URL(p.url()).pathname, "/gallery");
  await p.evaluate(async () => {
    for (const el of document.images) el.loading = "eager";
    await Promise.all([...document.images].map((el) => el.decode()));
  });
  assert.deepEqual(errors, []);
  console.log("Route animations, history and rapid navigation passed");
} finally {
  await browser.close();
}
