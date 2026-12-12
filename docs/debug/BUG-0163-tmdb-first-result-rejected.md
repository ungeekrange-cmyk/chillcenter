# BUG-0163 — Premier résultat TMDB écarté par l’enrichissement

Observé le 12 décembre 2026 pendant l’entretien du catalogue d’un
Raspberry Pi. Une recherche manuelle peut proposer des fiches alors que
l’enrichissement écarte les résultats à cause du titre ou de l’année.
Sur macOS et le Web, Forcer la reconnaissance imposait aussi une validation
par fiche.

Le serveur et l’action de reconnaissance prennent le premier résultat dans
l’ordre du fournisseur. Une recherche sans résultat laisse la fiche intacte.
Voir [ADR-0059](../architecture/decisions/ADR-0059-tmdb-first-result.md).

Les tests Rust vérifient l’ordre, la recherche de secours et la sélection du
premier résultat face à un second résultat plus proche de la fiche source.
Le parcours Chrome vérifie aussi le choix manuel du second résultat et
l’abandon d’une recherche forcée dont la réponse arrive après l’arrêt.
