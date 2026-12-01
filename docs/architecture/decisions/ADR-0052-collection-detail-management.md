# ADR-0052 — Gestion des sagas et listes de lecture depuis leur fiche

1er décembre 2026 · Interface commune macOS et web.

Les vues Sagas et Listes de lecture permettent d’ouvrir un groupe par sa
jaquette et d’en créer un. Modifier la jaquette, renommer et supprimer un
groupe se font depuis sa fiche. La confirmation de suppression reste liée à la
fiche et au groupe actifs.

Le sélecteur d’ajout utilise le tri par titre croissant pour chaque page,
y compris lorsque les filtres changent. La grille du sélecteur et celle des
membres conservent les cartes communes entre deux fenêtres de défilement.
Les cartes qui quittent la fenêtre sont retirées avec leurs demandes
de jaquette. La taille des grilles reste bornée par la fenêtre de rendu.

Cette décision remplace le choix de proposer Modifier et Supprimer sur l’index
dans [ADR-0037](ADR-0037-collection-cover-selection.md). Voir
[BUG-0154](../../debug/BUG-0154-collection-actions-and-poster-scroll.md).
