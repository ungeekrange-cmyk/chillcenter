"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.CHILL_PREVIEW_NODE_MODULES
  ? path.join(process.env.CHILL_PREVIEW_NODE_MODULES, "playwright") : "playwright");
const manifest = require("../themes/default/manifest.json");

function fixture() {
  const view = {
    stage: "connected", server_id: "fixture", profile_id: "profile",
    profiles: [{ id: "profile", name: "Test", revision: 1 }],
    library: { revision: 1 }, theme: "light",
    player_presentation: { fullscreen_on_start: false },
  };
  window.__TAURI__ = { core: { invoke: async (name, { command }) => {
    if (name === "player_command") {
      return {
        stage: "player", media_id: "video", title: "Test", position: 15, duration: 120,
        native: { loaded: true, paused: false, fullscreen: false, tracks: [], speed: 1 },
      };
    }
    switch (command.action) {
      case "boot":
      case "refresh": return view;
      case "resolve_appearance": return { appearance: { mode: "off", manual: "winter" } };
      case "sync_catalog": return { changed: false };
      default: return { items: [], has_more: false };
    }
  } } };
}

function checkPalettes({ manifest, preference, tone, mobile }) {
  const root = document.documentElement;
  const sidebar = document.querySelector(".sidebar");
  const stage = document.querySelector("#player-stage");
  const ink = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const errors = [];
  const color = value => {
    ink.clearRect(0, 0, 1, 1);
    ink.fillStyle = value;
    ink.fillRect(0, 0, 1, 1);
    return Array.from(ink.getImageData(0, 0, 1, 1).data);
  };
  const over = (front, back) => front.slice(0, 3).map((channel, i) =>
    (front[3] * channel + (255 - front[3]) * back[i]) / 255);
  const luminance = rgb => rgb.slice(0, 3)
    .map(channel => channel / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (foreground, background) => {
    const [a, b] = [luminance(foreground), luminance(background)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };

  root.dataset.theme = preference;
  root.dataset.tone = tone;
  for (const theme of [null, ...manifest.themes]) {
    const label = `${theme?.id || "off"} ${preference}/${tone}`;
    const resolution = theme ? { id: theme.id, decoration: theme.decoration, variant: theme[tone] } : null;
    ChillThemePack.apply(resolution, { baseUrl: "themes/", defaultLogo: manifest.default_logo });

    document.body.classList.remove("player-open");
    const sidebarBefore = getComputedStyle(sidebar).backgroundColor;
    for (const playing of [false, true]) {
      document.body.classList.toggle("player-open", playing);
      if (mobile) {
        if (getComputedStyle(sidebar).display !== "none") errors.push(label + " mobile sidebar visible");
        if (playing && stage.getBoundingClientRect().left !== 0) errors.push(label + " player does not fill the width");
        if (playing && getComputedStyle(document.querySelector(".mobile-nav")).display !== "none") {
          errors.push(label + " bottom navigation above player");
        }
        continue;
      }

      const bg = getComputedStyle(sidebar).backgroundColor;
      const background = color(bg);
      if (background[3] !== 255) errors.push(label + " sidebar is not opaque");
      if (bg !== sidebarBefore) errors.push(label + " player changed sidebar background");
      if (playing && Math.abs(stage.getBoundingClientRect().left - sidebar.getBoundingClientRect().right) > 1) {
        errors.push(label + " player overlaps sidebar");
      }

      for (const item of sidebar.querySelectorAll(".nav-item, .group-label")) {
        const style = getComputedStyle(item);
        const surface = over(color(style.backgroundColor), background);
        const state = item.classList.contains("active") ? "selected" : "resting";
        const textRatio = contrast(color(style.color), surface);
        if (textRatio < 4.5) errors.push(`${label} ${state} text ${item.textContent}: ${textRatio.toFixed(2)}`);
        const icon = item.querySelector(".nav-icon");
        if (icon) {
          const iconRatio = contrast(color(getComputedStyle(icon).color), surface);
          if (iconRatio < 3) errors.push(`${label} ${state} icon ${item.textContent}: ${iconRatio.toFixed(2)}`);
        }
      }
    }

    document.body.classList.add("player-fullscreen");
    if (getComputedStyle(sidebar).display !== "none" || stage.getBoundingClientRect().left !== 0) {
      errors.push(label + " fullscreen layout");
    }
    document.body.classList.remove("player-fullscreen");
  }
  return errors;
}

async function main() {
  const root = path.resolve(__dirname, "..");
  const browser = await chromium.launch({
    executablePath: process.env.CHILL_CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
  const failures = [];
  try {
    for (const [platform, entry, mobile] of [
      ["Mac interface", "ui/connected/index.html", false],
      ["Web desktop", "web/dist/index.html", false],
      ["Web mobile", "web/dist/index.html", true],
    ]) {
      const page = await browser.newPage({
        viewport: { width: mobile ? 390 : 1120, height: 900 },
        hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
      });
      await page.route(/^https?:/, route => route.abort());
      await page.addInitScript(fixture);
      await page.goto(pathToFileURL(path.join(root, entry)).href);
      await page.evaluate(() => window.chillReady);
      assert.equal(await page.evaluate(() => window.chillPlay("video")), true, platform);
      await page.evaluate(() => clearInterval(playerTimer));
      assert.equal(await page.locator("#player-stage").isVisible(), true, platform);
      const viewports = mobile ? [[390, 900], [915, 390]] : [[1120, 900], [880, 900]];
      for (const [width, height] of viewports) {
        await page.setViewportSize({ width, height });
        for (const systemTone of ["light", "dark"]) {
          await page.emulateMedia({ colorScheme: systemTone });
          await page.evaluate(() => window.refreshAppearance());
          for (const preference of ["light", "dark", "system"]) {
            const tone = preference === "system" ? systemTone : preference;
            const result = await page.evaluate(checkPalettes, { manifest, preference, tone, mobile });
            failures.push(...result.map(error => `${platform} (${width}px) ${error}`));
          }
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  assert.equal(failures.length, 0, failures.slice(0, 20).join("\n"));
  console.log("PASS sidebar contrast in 8 themes plus default, light/dark/system, Mac and responsive web.");
}

if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { fixture, checkPalettes };
