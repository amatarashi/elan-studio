import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
const base = "http://localhost:4188";
p.setDefaultTimeout(4500);
const issues = [];
p.on("pageerror", (err) => issues.push(err.message));
p.on("console", (m) => {
  if (m.type() === "error") issues.push(m.text());
});
p.on("request", (r) => {
  if (
    r.method() !== "GET" ||
    !r.url().startsWith(base) ||
    r.url().includes("375")
  )
    issues.push(r.url());
});
const $ = (q) => p.locator(q).first(),
  click = (q) => $(q).click(),
  key = (k) => p.keyboard.press(k);
try {
  await p.goto(base);
  await click(".hamburger");
  await key("Escape");
  await click(".hamburger");
  assert.equal(await $(".menu .logo").textContent(), "ÉLAN BEAUTY STUDIO");
  await click('.menu a[href="/services"]');
  await $(".catalog").waitFor();
  assert.equal(await p.evaluate(() => scrollY), 0);
  await p.goto(base + "/#services");
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#services").getBoundingClientRect().top - 74,
      ) < 3,
  );
  await click('.choices a[href="/services"]');
  await click(".filters button:nth-child(3)");
  await click(".catalog .btn");
  assert.equal(await $("form select").inputValue(), "4");
  await click("form button");
  assert.equal(await p.evaluate(() => document.activeElement.name), "master");
  await $("select[name=master]").selectOption("2");
  await $("input[name=date]").fill("2020-01-01");
  await click("form button");
  assert.equal(await p.evaluate(() => document.activeElement.name), "date");
  await $("input[name=date]").fill("2031-11-24");
  await $("select[name=time]").selectOption("11:00");
  await $("input[name=name]").fill("Тест");
  await $("input[name=tel]").fill("111");
  await click("form button");
  assert.equal(await p.evaluate(() => document.activeElement.name), "tel");
  await $("input[name=tel]").fill("375290000000");
  await click("form button");
  await $('dialog h2:has-text("оформлена")').waitFor();
  assert.equal(await p.evaluate(() => localStorage.length), 0);
  await key("Escape");
  await $("dialog").waitFor({ state: "detached" });
  console.log(
    "booking ok, restored focus",
    await p.evaluate(() => document.activeElement.className),
  );
  await p.goto(base + "/masters");
  await click("#profile1 .btn");
  assert.equal(await $("select[name=master]").inputValue(), "1");
  await key("Escape");
  await p.goto(base + "/gallery");
  await click(".filters button:nth-child(3)");
  assert.equal(await p.locator(".gallery button").count(), 3);
  await click(".gallery button");
  const prev = await $("dialog img").getAttribute("alt");
  await key("ArrowRight");
  assert.notEqual(await $("dialog img").getAttribute("alt"), prev);
  await key("ArrowLeft");
  assert.equal(await $("dialog img").getAttribute("alt"), prev);
  await key("Escape");
  console.log("gallery ok");
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto(base);
  assert.equal(await p.locator(".pager").count(), 0);
  await click(".scroll-cue");
  await p.waitForTimeout(170);
  assert.ok(
    await p.evaluate(
      () =>
        scrollY > 0 &&
        document.querySelector("#intro").getBoundingClientRect().top > 80,
    ),
  );
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#intro").getBoundingClientRect().top - 74,
      ) < 3,
  );
  await p.goto(base + "/#services");
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#services").getBoundingClientRect().top - 74,
      ) < 3,
  );
  await click('.choice:has-text("Окрашивание")');
  assert.match(await $(".selection:visible").innerText(), /120 BYN/);
  await click(".selection:visible a");
  await $(".catalog").waitFor();
  assert.match(await $(".catalog h3").innerText(), /Окрашивание/);
  await p.goto(base + "/#intro");
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#intro").getBoundingClientRect().top - 74,
      ) < 3,
  );
  for (const [i, title] of [
    "Знакомство",
    "Ваш ритуал",
    "Результат",
  ].entries()) {
    await click(".stage-nav button:nth-child(" + (i + 1) + ")");
    await p.waitForFunction(
      (title) =>
        document.querySelector(".visit .current h3")?.textContent === title,
      title,
    );
    await p.waitForTimeout(800);
  }
  await $(".portraits article:last-child").hover();
  await click(".portraits article:last-child .btn");
  assert.equal(await $("select[name=master]").inputValue(), "3");
  await key("Escape");
  await $("dialog").waitFor({ state: "detached" });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForFunction(
    () => !document.documentElement.classList.contains("lenis"),
  );
  assert.equal(
    await $(".panorama").evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await p.evaluate(async () => {
    for (const el of document.images) el.loading = "eager";
    await Promise.all([...document.images].map((el) => el.decode()));
  });
  console.log("scroll, reduced motion and images ok");
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
