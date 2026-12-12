// Exercises bulk selection with the real shared UI and a synthetic catalogue.
"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require(process.env.CHILL_PREVIEW_NODE_MODULES
  ? path.join(process.env.CHILL_PREVIEW_NODE_MODULES, "playwright") : "playwright");

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHILL_CHROME_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route(/^https?:/, route => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem("chillcenter-interface-language", "fr");
      const items = Array.from({ length: 159 }, (_, index) => ({
        id: "fixture-" + index,
        title: index === 158 ? "Autre film" : "Lot " + String(index + 1).padStart(2, "0"),
        relative_path: "Films/Exemple " + (index + 1) + ".mkv",
      }));
      let epoch = 20;
      const view = { stage: "connected", server_id: "fixture", profile_id: "profile", profiles: [{ id: "profile", name: "Test", revision: 1 }],
        library: { revision: 1 }, theme: "dark", capabilities: ["library_audit"] };
      const fixture = window.missingFixture = { requests: [], audits: [], conflict: true, timeout: false };
      window.__TAURI__ = { core: { invoke: async (name, { command }) => {
        if (name !== "ui_command") return {};
        const { action, offset = 0 } = command;
        if (action === "boot" || action === "refresh") return { ...view };
        if (action === "scan_status") return { running: false, count: null };
        if (action === "start_scan") {
          items.push({ id: "after-scan", title: "Fiche après le scan", relative_path: "Films/Scan.mkv" });
          epoch++;
          return { started: true };
        }
        if (action === "resolve_appearance") return { ambiance: null, appearance: { mode: "off", manual: "winter" } };
        if (action === "library_audit" && command.kind !== "unavailable") {
          fixture.audits.push(command.kind);
          return { items: [], has_more: false, last_scan: 1796641031 };
        }
        if (action === "library_audit" || action === "unavailable") return {
          items: items.slice(offset, offset + 48), epoch, last_scan: 1796641031,
          last_scan_failed: false, has_more: offset + 48 < items.length,
        };
        if (action === "forget_unavailable") {
          fixture.requests.push(command);
          if (fixture.conflict) {
            fixture.conflict = false;
            epoch++;
            throw Object.assign(new Error("Le catalogue a changé."), { status: 409, code: "IMPORT_PLAN_STALE" });
          }
          assertEpoch(command.expected_epoch);
          if (command.media_ids.length > 70) throw new Error("Lot trop volumineux pour le Pi");
          for (const id of command.media_ids) {
            const index = items.findIndex(item => item.id === id);
            if (index < 0) throw new Error("Unlisted item");
            items.splice(index, 1);
          }
          epoch++;
          if (fixture.timeout) {
            throw Object.assign(new Error("Le délai de réponse est dépassé."), { status: 408, code: "REQUEST_TIMEOUT" });
          }
          return { removed: true };
        }
        if (action === "sync_catalog") return { changed: false };
        if (action === "tmdb_status") return { configured: false };
        return { items: [], has_more: false };
      } } };
      function assertEpoch(value) {
        if (value !== epoch) throw new Error("Wrong catalogue epoch");
      }
    });
    await page.goto("file://" + path.resolve(__dirname, "../ui/connected/index.html"));
    await page.evaluate(() => window.chillReady);
    await page.locator("#admin-toggle").click();
    const card = page.locator("#unavailable-admin");
    const rowChecks = card.locator(".missing-video-list input");
    await rowChecks.first().waitFor();
    assert.equal(await rowChecks.count(), 48);
    assert.deepEqual(await page.evaluate(() => missingFixture.audits), []);
    const audit = card.locator("#library-audit");
    assert.equal(await audit.locator("select").isVisible(), false);
    await audit.locator("summary").click();
    await audit.locator("select").selectOption("missing_episodes");
    await audit.getByText("Aucun signalement dans cette vue.").waitFor();
    assert.equal(await audit.locator("option:checked").textContent(), "Épisodes absents des saisons");
    await audit.locator("summary").click();
    const selectAll = card.getByRole("checkbox", { name: "Tout sélectionner" });
    await selectAll.check();
    await card.getByText("159 dans la sélection", { exact: true }).waitFor();
    await card.getByRole("button", { name: "Suivant" }).click();
    assert.equal(await rowChecks.count(), 48);
    assert.equal(await rowChecks.last().isChecked(), true);
    await card.getByRole("button", { name: "Tout décocher" }).click();
    assert.equal(await rowChecks.last().isChecked(), false);
    await card.getByText("0 dans la sélection", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => missingFixture.requests), []);
    await card.getByRole("searchbox").fill("lot");
    await selectAll.check();
    await card.getByText("158 dans la sélection", { exact: true }).waitFor();
    const remove = card.getByRole("button", { name: "Retirer du catalogue" });
    const modal = page.getByRole("dialog", { name: "Retirer 158 fiches du catalogue ?" });
    await remove.click();
    await modal.getByRole("button", { name: "Annuler" }).click();
    assert.deepEqual(await page.evaluate(() => missingFixture.requests), []);

    await remove.click();
    await modal.getByRole("button", { name: "Confirmer le retrait" }).click();
    await card.getByText(/Le catalogue a changé.*Actualisez/).waitFor();
    assert.equal(await remove.isDisabled(), true);
    await card.getByRole("button", { name: "Actualiser la liste" }).click();
    await card.getByRole("searchbox").fill("lot");
    await selectAll.check();
    await remove.click();
    await modal.getByRole("button", { name: "Confirmer le retrait" }).click();
    await card.getByText("158 fiches retirées du catalogue.", { exact: true }).waitFor();
    await card.getByText("Autre film", { exact: true }).waitFor();
    const requests = await page.evaluate(() => missingFixture.requests);
    assert.equal(requests.length, 4);
    assert.deepEqual(requests.map(request => request.expected_epoch), [20, 21, 22, 23]);
    const batches = requests.slice(1);
    assert.deepEqual(batches.map(request => request.media_ids.length), [70, 70, 18]);
    assert.deepEqual(batches.flatMap(request => request.media_ids), Array.from({ length: 158 }, (_, i) => "fixture-" + i));
    assert.ok(batches.every(request => request.confirmed));
    await page.setViewportSize({ width: 390, height: 820 });
    assert.equal(await card.evaluate(node => node.scrollWidth <= node.clientWidth + 1), true);
    await page.evaluate(() => { missingFixture.timeout = true; });
    await selectAll.check();
    await remove.click();
    await page.getByRole("dialog", { name: "Retirer cette fiche du catalogue ?" })
      .getByRole("button", { name: "Confirmer le retrait" }).click();
    await card.getByText("La fiche ne figure plus parmi les vidéos manquantes.", { exact: true }).waitFor();
    await card.getByText("Aucune vidéo manquante dans le catalogue.", { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => missingFixture.requests.length), 5);
    await page.locator("#scan").click();
    await card.getByText("Fiche après le scan", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS missing videos: selecting across pages, search, cancellation, stale catalogue, batch, mobile layout and confirmed outcome after timeout.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
