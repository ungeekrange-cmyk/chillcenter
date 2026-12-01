# BUG-0154 — Actions de collection et jaquettes pendant le défilement

1er décembre 2026 · Interface partagée des clients web et macOS.

Les vignettes de l’index proposaient Modifier et Supprimer. Le sélecteur
d’ajout déléguait l’ordre au tri par défaut du catalogue. À chaque événement
de défilement, il recréait toutes les cartes et leurs cibles de jaquette.
La grille des membres déplaçait aussi les cartes existantes dans un nouveau
conteneur.

La gestion s’ouvre depuis la fiche de la saga ou de la liste. Une action
issue d’une fiche quittée est ignorée. Les demandes du sélecteur utilisent le
tri A–Z du catalogue. Le défilement conserve le conteneur, les cartes qui se
recouvrent et leurs images chargées.

Les régressions couvrent les deux types de groupes, la pagination A–Z et
la conservation d’une image lors d’un changement de fenêtre. La suite
JavaScript et documentaire a validé 446 tests. Chromium a confirmé les deux
parcours de gestion, le tri sur trois pages et la conservation de la jaquette
et du focus pendant un défilement avec un catalogue fictif.
