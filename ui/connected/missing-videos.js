"use strict";

(() => {
  const pageSize = 48;
  const removalBatchSize = 70;
  const maxSelection = 1000;
  const t = (text, ...values) => window.chillI18n.t(text, ...values);
  const scope = () => `${state.server_id}:${state.profile_id || ""}`;
  const normalize = value => String(value || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  let section, scanNote, notice, content, dialog, refresh;
  let generation = 0, openedScope = "", removing = false;

  const settingsOpen = () => shellSection === "admin" && !$("admin-panel").hidden && !state.downloads_only;

  function action(text, onclick, style = "secondary") {
    const control = node("button", text, style);
    control.type = "button";
    control.onclick = onclick;
    return control;
  }

  function confirmRemoval(count) {
    dialog?.remove();
    dialog = node("dialog", undefined, "missing-video-confirm");
    const heading = node("h2", count === 1 ? t("Retirer cette fiche du catalogue ?") : t("Retirer {0} fiches du catalogue ?", count));
    heading.id = "missing-video-confirm-title";
    dialog.setAttribute("aria-labelledby", heading.id);
    const controls = node("div", undefined, "actions");
    const cancel = action(t("Annuler"), () => dialog.close("cancel"));
    cancel.autofocus = true;
    controls.append(cancel, action(t("Confirmer le retrait"), () => dialog.close("confirm"), "danger"));
    dialog.append(heading, node("p", t("Les reprises, notes, états vus et associations des fiches sélectionnées seront effacés pour tous les profils. Les fichiers du NAS seront conservés.")), controls);
    document.body.append(dialog);
    return new Promise(resolve => {
      const currentDialog = dialog;
      currentDialog.addEventListener("close", () => {
        if (dialog === currentDialog) dialog = null;
        currentDialog.remove();
        resolve(currentDialog.returnValue === "confirm");
      }, { once: true });
      currentDialog.showModal();
    });
  }

  async function readSnapshot(current) {
    const audit = state.profile_id && state.capabilities?.includes("library_audit");
    const read = offset => libraryRead(offset === 0 && audit
      ? { action: "library_audit", kind: "unavailable", offset }
      : { action: "unavailable", offset, limit: pageSize }, current);
    const items = [], paths = new Map();
    let page = await read(0);
    const firstPage = page, epoch = page?.epoch;
    while (current()) {
      if (!page || epoch == null || page.epoch !== epoch || !Array.isArray(page.items)
          || page.items.length > pageSize || (page.has_more && !page.items.length)
          || items.length + page.items.length > 30000) return null;
      for (const item of page.items) {
        if (paths.has(item.id)) return null;
        paths.set(item.id, item.relative_path);
        items.push(item);
      }
      if (!page.has_more) return { epoch, items, paths, audit: audit ? firstPage : null };
      page = await read(items.length);
    }
    return null;
  }

  function showSnapshot(snapshot, current) {
    if (!snapshot) {
      content.replaceChildren(node("p", t("Impossible de charger une liste à jour."), "muted"), action(t("Réessayer"), load));
      return;
    }
    const audit = snapshot.audit;
    if (audit) {
      scanNote.textContent = audit.last_scan_failed ? (audit.failed_root
        ? t("Dernier essai incomplet sur l’emplacement {0}.", audit.failed_root) : t("Dernier essai de scan incomplet."))
        : audit.last_scan == null ? t("Aucun scan terminé.")
          : t("Dernier scan terminé : {0}", new Date(audit.last_scan * 1000).toLocaleString());
    }
    render(snapshot, current);
  }

  async function load() {
    openedScope = scope();
    const request = ++generation, target = openedScope;
    const current = () => request === generation && target === scope() && settingsOpen();
    scanNote.textContent = "";
    content.replaceChildren(node("p", t("Chargement…"), "muted"));
    const snapshot = await readSnapshot(current);
    if (current()) showSnapshot(snapshot, current);
  }

  function render(snapshot, current) {
    const { items } = snapshot;
    if (!items.length) {
      content.replaceChildren(node("p", t("Aucune vidéo manquante dans le catalogue."), "muted"));
      return;
    }

    const target = scope(), selected = new Set(), rows = new Map();
    const search = node("input");
    search.type = "search";
    search.placeholder = t("Titre ou chemin");
    search.setAttribute("aria-label", t("Rechercher une vidéo manquante"));
    const all = node("input");
    all.type = "checkbox";
    const allLabel = node("label", undefined, "missing-video-check");
    allLabel.append(all, node("span", t("Tout sélectionner")));
    const count = node("span", "");
    count.setAttribute("role", "status");
    const remove = action(t("Retirer du catalogue"), removeSelection, "danger");
    const clear = action(t("Tout décocher"), () => {
      selected.clear();
      updateSelection();
    });
    const limitNote = node("p", t("Filtrez la liste pour sélectionner au plus 1 000 fiches à la fois."), "muted");
    const list = node("ul", undefined, "missing-video-list");
    const previous = action(t("Précédent"), () => { offset -= pageSize; drawRows(); });
    const next = action(t("Suivant"), () => { offset += pageSize; drawRows(); });
    const range = node("span", "", "muted");
    const pagination = node("div", undefined, "missing-video-pagination");
    pagination.append(range, previous, next);
    const toolbar = node("div", undefined, "missing-video-toolbar");
    const selection = node("div", undefined, "missing-video-selection");
    const actions = node("div", undefined, "missing-video-actions");
    selection.append(allLabel, count);
    actions.append(clear, remove);
    toolbar.append(selection, actions);
    let offset = 0, matches = items, refreshRequired = false;

    function updateSelection() {
      const included = matches.filter(item => selected.has(item.id)).length;
      const exceedsLimit = selected.size - included + matches.length > maxSelection;
      all.checked = matches.length > 0 && included === matches.length;
      all.indeterminate = included > 0 && !all.checked;
      all.disabled = removing || refreshRequired || !matches.length || (exceedsLimit && !all.checked);
      clear.hidden = selected.size === 0;
      clear.disabled = removing || refreshRequired;
      remove.disabled = removing || refreshRequired || selected.size === 0;
      count.textContent = t("{0} dans la sélection", selected.size);
      limitNote.hidden = !exceedsLimit && selected.size < maxSelection;
      for (const [id, check] of rows) {
        check.checked = selected.has(id);
        check.disabled = removing || refreshRequired || (!check.checked && selected.size >= maxSelection);
      }
    }

    function drawRows() {
      list.replaceChildren();
      list.scrollTop = 0;
      rows.clear();
      for (const item of matches.slice(offset, offset + pageSize)) {
        const row = node("li"), label = node("label", undefined, "missing-video-check"), check = node("input");
        check.type = "checkbox";
        check.onchange = () => {
          if (check.checked && selected.size < maxSelection) selected.add(item.id);
          else selected.delete(item.id);
          updateSelection();
        };
        rows.set(item.id, check);
        const description = node("span", undefined, "missing-video-title");
        description.append(node("strong", item.title), node("small", item.relative_path, "muted"));
        label.append(check, description);
        row.append(label);
        list.append(row);
      }
      if (!matches.length) list.append(node("li", t("Aucun résultat pour cette recherche."), "muted"));
      range.textContent = matches.length
        ? t("{0}–{1} sur {2}", offset + 1, Math.min(offset + pageSize, matches.length), matches.length)
        : "";
      previous.disabled = offset === 0;
      next.disabled = offset + pageSize >= matches.length;
      pagination.hidden = matches.length <= pageSize;
      updateSelection();
    }

    async function removeSelection() {
      if (!current() || removing || refreshRequired || !selected.size) return;
      const ids = [...selected];
      if (!await confirmRemoval(ids.length) || !current() || removing) return;
      removing = true;
      refresh.disabled = true;
      updateSelection();
      notice.textContent = t("Retrait en cours…");
      let latest = snapshot, removed = 0, uncertain = false;
      try {
        for (let offset = 0; offset < ids.length && current(); offset += removalBatchSize) {
          const batch = ids.slice(offset, offset + removalBatchSize);
          if (!batch.every(id => latest.paths.has(id) && latest.paths.get(id) === snapshot.paths.get(id))) {
            throw new Error(t("Les vidéos manquantes ont changé."));
          }
          if (ids.length > removalBatchSize) {
            notice.textContent = t("Retrait en cours… {0} sur {1} fiches.", removed, ids.length);
          }
          try {
            const result = await invoke({ action: "forget_unavailable", media_ids: batch, expected_epoch: latest.epoch, confirmed: true });
            if (result?.removed !== true) throw new Error(t("Le serveur n’a pas confirmé le retrait."));
            latest = null;
          } catch (error) {
            if (!current() || !(error?.status === 408 || error?.status === 504
                || ["REQUEST_TIMEOUT", "NETWORK_TIMEOUT", "CONNECTION_FAILED"].includes(error?.code))) throw error;
            notice.textContent = t("Réponse du serveur interrompue. Vérification du catalogue…");
            latest = await readSnapshot(current);
            if (!latest || batch.some(id => latest.paths.has(id))) throw error;
            uncertain = true;
          }
          removed += batch.length;
          if (!current()) return;
          latest ??= await readSnapshot(current);
          if (!current()) return;
          if (!latest) throw new Error(t("Impossible de charger une liste à jour."));
        }
        if (!current()) return;
        notice.textContent = uncertain
          ? ids.length === 1 ? t("La fiche ne figure plus parmi les vidéos manquantes.")
            : t("Les {0} fiches ne figurent plus parmi les vidéos manquantes.", ids.length)
          : ids.length === 1 ? t("Une fiche retirée du catalogue.")
            : t("{0} fiches retirées du catalogue.", ids.length);
      } catch (error) {
        refreshRequired = true;
        if (current()) {
          const partial = removed ? t("{0} fiches traitées sur {1}.", removed, ids.length) : "";
          notice.textContent = [partial, error?.message, t("Actualisez la liste avant de réessayer.")].filter(Boolean).join(" ");
        }
        return;
      } finally {
        removing = false;
        refresh.disabled = false;
        if (removed && target === scope()) {
          invalidateFacetBase();
          void syncAfterMutation();
        }
        if (current()) updateSelection();
        else window.refreshMissingVideos();
      }
      showSnapshot(latest, current);
    }

    search.oninput = () => {
      const query = normalize(search.value).trim();
      matches = items.filter(item => normalize(`${item.title} ${item.relative_path}`).includes(query));
      offset = 0;
      drawRows();
    };
    all.onchange = () => {
      if (all.disabled) return;
      for (const { id } of matches) {
        if (all.checked) selected.add(id);
        else selected.delete(id);
      }
      updateSelection();
    };
    const filter = node("div", undefined, "missing-video-filter");
    filter.append(search, node("span", items.length === 1 ? t("1 fiche manquante") : t("{0} fiches manquantes", items.length), "muted"));
    content.replaceChildren(filter, toolbar, limitNote, list, pagination);
    drawRows();
  }

  window.refreshMissingVideos = (afterScan = false) => {
    if (afterScan) openedScope = "";
    if (!section || section.hidden || !settingsOpen() || removing || openedScope === scope()) return;
    notice.textContent = "";
    void load();
  };

  window.openMissingVideos = () => {
    if (!section) {
      section = node("section");
      section.id = "unavailable-admin";
      section.dataset.settingsCategory = "library";
      const head = node("div", undefined, "missing-video-head");
      scanNote = node("p", "", "muted");
      notice = node("p", "");
      notice.setAttribute("role", "status");
      content = node("div");
      refresh = action(t("Actualiser"), () => { notice.textContent = ""; void load(); });
      refresh.setAttribute("aria-label", t("Actualiser la liste"));
      head.append(node("h2", t("Vidéos manquantes")), refresh);
      section.append(head, scanNote, notice, content);
      $("library-settings").after(section);
    }
    openedScope = "";
    const audit = $("library-audit");
    if (audit) audit.open = false;
    window.refreshConfiguration?.();
  };
})();
