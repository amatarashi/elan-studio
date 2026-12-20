import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const width of [1440, 390, 320]) {
    const mobile = width < 900;
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: mobile,
    });
    p.setDefaultTimeout(4500);
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const base = "http://localhost:4188";
    const css = (sel, prop) =>
      p.locator(sel).evaluate((el, prop) => getComputedStyle(el)[prop], prop);
    const scroll = async (sel, offset) => {
      await p
        .locator(sel)
        .first()
        .evaluate(
          (el, offset) =>
            window.scrollTo(
              0,
              el.getBoundingClientRect().top + scrollY - offset,
            ),
          offset,
        );
      await p.waitForTimeout(140);
    };
    await p.goto(base);
    await p.locator("h1").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1200);
    await p.locator(".opening .btn").hover({ position: { x: 18, y: 12 } });
    await p.waitForTimeout(350);
    assert.equal((await css(".opening .btn", "translate")) === "none", mobile);
    await scroll(".essay h2", 750);
    const start = await css(".essay h2 span", "clipPath");
    await scroll(".essay h2", 250);
    assert.equal(start === (await css(".essay h2 span", "clipPath")), mobile);
    for (const i of [3, 4]) {
      const button = p.locator(".choice").nth(i);
      if (mobile) await button.tap();
      else await button.click();
      await p.waitForTimeout(1000);
      const sel = mobile ? ".mobile-detail img" : ".service-image .show img";
      if (!mobile) {
        await scroll(".service-image", 110);
        await p.waitForTimeout(250);
      }
      assert.equal(
        await p.locator(sel).getAttribute("src"),
        "/" + (i + 10) + ".webp",
      );
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      await p.locator(sel).evaluate((el) => el.decode());
      await p.locator(".selection:visible a").click();
      await p.waitForURL("**/services?category=" + i);
      await p.locator(".catalog-image .show img").waitFor();
      assert.equal(
        await p.locator(".catalog-image .show img").getAttribute("src"),
        "/" + (i + 10) + ".webp",
      );
      await p.goBack();
      await p.locator(".choice").first().waitFor();
      await p.waitForTimeout(650);
    }
    await scroll(".moments", 90);
    const top = await p
      .locator(".moments .btn")
      .evaluate((el) => el.getBoundingClientRect().top);
    for (const [i, word] of [
      "Ваш момент.",
      "Ваш стиль.",
      "Ваш ÉLAN.",
    ].entries()) {
      const btn = p.locator(".moment-options button").nth(i);
      if (mobile) await btn.tap();
      else await btn.click();
      await p.waitForTimeout(550);
      assert.equal(
        await p
          .locator(".moments .chosen")
          .innerText()
          .then((t) => t.trim()),
        word,
      );
      assert.equal(await btn.getAttribute("aria-pressed"), "true");
      assert.ok(
        Math.abs(
          (await p
            .locator(".moments .btn")
            .evaluate((el) => el.getBoundingClientRect().top)) - top,
        ) < 2,
      );
    }
    await p.locator(".moments .btn").click();
    await p.locator("form").waitFor();
    await p.keyboard.press("Escape");
    await p.locator("dialog").waitFor({ state: "detached" });
    await p.goto(base + "/about");
    await scroll(".principle", 710);
    const before = await css(".principle:first-of-type h2", "transform");
    await scroll(".principle", 300);
    assert.equal(
      before === (await css(".principle:first-of-type h2", "transform")),
      mobile,
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await css(".principle:first-of-type h2", "animationName"),
      "none",
    );
    console.log(width, "interaction checks passed");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
