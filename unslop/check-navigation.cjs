// Run with Playwright available via NODE_PATH, against a running portfolio server.
/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node CommonJS browser check. */
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

const baseURL = process.argv[2] || "http://127.0.0.1:3140";
const screenshotDir = process.env.PORTO_SCREENSHOTS;

async function checkOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "No horizontal page overflow");
}

async function checkFolders(page, mobile, screenshotSuffix) {
  const folders = page.getByRole("button", { name: /^Open ARCHIVE .* folder$/ });
  assert.equal(await folders.count(), 3);
  for (const category of ["ACADEMIC", "WORK & FIELD", "LEADERSHIP"]) {
    const toggle = page.getByRole("button", { name: new RegExp(`^Open ARCHIVE .*${category} folder$`) });
    await toggle.focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("region", { name: new RegExp(`${category} stories$`) });
    await panel.waitFor({ state: "visible" });
    const indicators = panel.getByRole("group").getByRole("button");
    assert.equal(await indicators.count(), 3);
    assert.equal(await indicators.nth(0).getAttribute("aria-pressed"), "true");
    const floating = page.locator('.folder-float').filter({ has: page.getByRole('button', { name: new RegExp(`^Close ARCHIVE .*${category} folder$`) }) });
    assert.ok(await floating.evaluate((element) => {
      const style = getComputedStyle(element);
      return style.animationPlayState === "paused" || style.animationName === "none";
    }), "Open folders stop floating");
    await panel.getByRole("button", { name: /^Next / }).click();
    assert.equal(await indicators.nth(1).getAttribute("aria-pressed"), "true");
    await panel.getByRole("button", { name: /^Previous / }).click();
    assert.equal(await indicators.nth(0).getAttribute("aria-pressed"), "true");
    await panel.getByRole("button", { name: /^Previous / }).click();
    assert.equal(await indicators.nth(2).getAttribute("aria-pressed"), "true", "Previous wraps to last story");
    await indicators.nth(0).click();
    if (mobile) {
      await panel.dispatchEvent("touchstart", { touches: [{ clientX: 250, clientY: 250 }] });
      await panel.dispatchEvent("touchend", { changedTouches: [{ clientX: 140, clientY: 255 }] });
      assert.equal(await indicators.nth(1).getAttribute("aria-pressed"), "true", "Horizontal swipe changes story");
      await panel.dispatchEvent("touchstart", { touches: [{ clientX: 150, clientY: 150 }] });
      await panel.dispatchEvent("touchend", { changedTouches: [{ clientX: 160, clientY: 260 }] });
      assert.equal(await indicators.nth(1).getAttribute("aria-pressed"), "true", "Vertical scroll does not change story");
    }
    await checkOverflow(page);
    if (screenshotDir && category === "ACADEMIC") await floating.screenshot({ path: path.join(screenshotDir, `folder-${screenshotSuffix}.png`) });
    const close = page.getByRole("button", { name: new RegExp(`^Close ARCHIVE .*${category} folder$`) });
    await close.focus();
    await page.keyboard.press("Enter");
    await panel.waitFor({ state: "detached" });
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
  try {
    if (screenshotDir) await fs.mkdir(screenshotDir, { recursive: true });
    for (const width of [1440, 375]) {
      for (const reducedMotion of ["reduce", "no-preference"]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion, hasTouch: width === 375 });
        page.setDefaultTimeout(20000);
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(baseURL);
        await checkOverflow(page);
        if (screenshotDir) await page.screenshot({ path: path.join(screenshotDir, `hero-${width}-${reducedMotion}.png`) });
        await page.getByRole("link", { name: "Explore My Profile", exact: true }).click();
        await page.waitForURL("**/profile");
        await page.getByRole("heading", { name: "PROFILE", exact: true }).waitFor();
        await checkFolders(page, width === 375, `${width}-${reducedMotion}`);
        await page.getByRole("button", { name: "Open navigation menu" }).click();
        await page.locator(".stagger-list").getByRole("link", { name: /Projects/ }).click();
        await page.waitForURL("**/#projects");
        const selectors = page.locator(".projects-selector button");
        assert.equal(await selectors.count(), 6);
        for (let index = 0; index < 6; index++) {
          await selectors.nth(index).click();
          assert.equal(await selectors.nth(index).getAttribute("aria-pressed"), "true");
          const title = (await page.locator(".projects-spotlight-title").innerText()).trim();
          assert.equal((await page.locator(".card-swap-card.is-front .card-swap-title").innerText()).trim(), title);
          assert.ok((await selectors.nth(index).innerText()).includes(title), "Selector, visual and story agree");
        }
        const activeBefore = await page.locator(".projects-spotlight-title").innerText();
        await page.waitForTimeout(5600);
        assert.equal(await page.locator(".projects-spotlight-title").innerText(), activeBefore, "Projects do not autoplay");
        await page.getByText("View Case Study", { exact: true }).click();
        assert.equal(await page.locator("details[open]").count(), 1);
        assert.equal(await page.getByRole("dialog").count(), 0, "Case study is inline, not a lightbox");
        await page.getByRole("button", { name: "Zoom visual", exact: true }).click();
        await page.getByRole("dialog").waitFor();
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        await page.getByRole("button", { name: "Next project card" }).click();
        assert.notEqual(await page.locator(".projects-spotlight-title").innerText(), activeBefore);
        assert.equal((await page.locator(".projects-spotlight-title").innerText()).trim(), (await page.locator(".card-swap-card.is-front .card-swap-title").innerText()).trim());
        await checkOverflow(page);
        const selectorBox = await page.locator(".projects-selector").boundingBox();
        const visualBox = await page.locator(".card-swap").boundingBox();
        const storyBox = await page.locator(".projects-spotlight-brief").boundingBox();
        if (width === 375) {
          assert.ok(selectorBox.y < visualBox.y && visualBox.y < storyBox.y, "Mobile order is selector, visual, story");
        } else {
          assert.ok(visualBox.x < storyBox.x, "Desktop visual sits to the left of story");
        }
        if (screenshotDir) await page.locator("#projects").screenshot({ path: path.join(screenshotDir, `projects-${width}-${reducedMotion}.png`) });
        await page.getByRole("button", { name: "Open navigation menu" }).click();
        await page.locator(".stagger-list").getByRole("link", { name: /Profile/ }).click();
        await page.waitForURL("**/profile");
        await page.locator(".site-brand").click();
        await page.waitForURL(baseURL + "/");
        await page.getByRole("link", { name: "View Selected Work", exact: true }).click();
        await page.waitForURL("**/#projects");
        assert.deepEqual(errors, []);
        console.log(`PASS ${width}px / ${reducedMotion}: both entry points, navigation, six projects, no autoplay, case study, zoom, folders, overflow, runtime errors`);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
