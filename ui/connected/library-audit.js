"use strict";
(() => {
  const kinds = [
    ["duplicates", "Doublons probables"],
    ["missing_episodes", "Épisodes absents des saisons"],
    ["single_title_sagas", "Sagas à un seul titre"],
  ];
  const t = (key, ...args) => window.chillI18n.t(key, ...args);
  let section, choices, results, kind = kinds[0][0], generation = 0, mountedContext;

  const context = () => `${state.server_id}:${state.profile_id}`;
  const active = () => Boolean(state.profile_id && !state.downloads_only && state.capabilities?.includes("library_audit"));

  function mediaLabel(item) {
    return button(item.title, () => window.catalogOpenMedia(item.id));
  }

  function showIssue(issue, refresh) {
    const row = node("li");
    if (issue.kind === "duplicate") {
      row.append(node("p", t("Copies signalées : {0}", issue.count)));
      for (const item of issue.media) {
        const entry = node("div", undefined, "audit-media");
        entry.append(mediaLabel(item), node("small", item.relative_path, "muted"));
        row.append(entry);
      }
    } else if (issue.kind === "missing") {
      row.append(button(issue.series, () => window.catalogOpenMedia(issue.anchor_id)));
      const number = issue.from === issue.through ? `E${issue.from}` : `E${issue.from}–E${issue.through}`;
      row.append(node("p", t("Saison {0} · {1}", issue.season, number), "muted"));
    } else if (issue.kind === "saga") {
      row.append(node("p", issue.name), mediaLabel(issue.member));
      row.append(button(t("Retirer la saga"), async () => {
        if (!confirm(t("Retirer la saga « {0} » ? « {1} » et son historique restent au catalogue.", issue.name, issue.member.title))) return;
        await libraryRead({ action: "delete_saga", id: issue.id, expected_revision: issue.revision }, refresh.current);
        if (refresh.current()) {
          await refresh.reload();
          void syncAfterMutation();
        }
      }, "danger"));
    }
    return row;
  }

  async function load(offset = 0) {
    const request = ++generation, scope = context();
    const current = () => request === generation && shellSection === "admin" && !$("admin-panel").hidden && section.open && active() && scope === context();
    results.replaceChildren(node("p", t("Chargement…"), "muted"));
    const page = await libraryRead({ action: "library_audit", kind, offset }, current);
    if (!current()) return;
    if (!page) {
      results.replaceChildren(button(t("Réessayer"), () => load(offset)));
      return;
    }
    const refresh = { current, reload: () => load(offset) };
    const issues = node("ul", undefined, "audit-issues");
    const limit = 24;
    for (const item of page.items) issues.append(showIssue(item, refresh));
    if (issues.children.length) results.replaceChildren(issues);
    else results.replaceChildren(node("p", t("Aucun signalement dans cette vue."), "muted"));
    if (offset || page.has_more) {
      const nav = node("div", undefined, "actions");
      const previous = button(t("Précédent"), () => load(Math.max(0, offset - limit)));
      previous.disabled = offset === 0;
      nav.append(previous);
      if (page.has_more) nav.append(button(t("Suivant"), () => load(offset + limit)));
      results.append(nav);
    }
  }

  window.mountLibraryAudit = parent => {
    if (!active()) {
      if (section) section.hidden = true;
      return;
    }
    if (!section) {
      section = node("details", undefined, "settings-disclosure");
      section.id = "library-audit";
      choices = node("select");
      for (const [value, label] of kinds) {
        const option = node("option", t(label));
        option.value = value;
        choices.append(option);
      }
      choices.value = kind;
      choices.onchange = () => { kind = choices.value; void load(); };
      const label = node("label", t("Signalements"));
      label.append(choices);
      results = node("div");
      section.append(node("summary", t("Autres signalements")), label, results);
      section.addEventListener("toggle", () => {
        if (section.open && shellSection === "admin" && !$("admin-panel").hidden && active()) void load();
      });
      parent.append(section);
    }
    if (mountedContext !== context()) {
      mountedContext = context();
      generation++;
      section.open = false;
      results.replaceChildren();
    }
    section.hidden = false;
  };
})();
