# BUG-0162 — Retrait groupé difficile à trouver

Observé dans Chill Center 0.7.17 sur macOS le 8 décembre 2026. À l’ouverture
de Configuration, la vue Tout réunissait l’ensemble des réglages. Le retrait
groupé était replié sous le scan. Plus bas, le rapport de la bibliothèque
affichait les épisodes manquants dans les saisons sous un intitulé similaire.

La build installée a affiché les 235 références manquantes dans le premier
panneau. Tout sélectionner a sélectionné les 235 fiches et le bouton de
retrait a affiché la confirmation correspondante. Le contrôle a annulé la
confirmation.

Bibliothèque s’ouvre désormais par défaut. Les actions de sélection sont
visibles dès le chargement de la liste. Les épisodes absents des saisons
figurent avec les autres signalements dans un volet replié au sein du même
panneau.

Le parcours Chrome sur un catalogue fictif a vérifié la sélection entre
plusieurs pages, le filtrage, l’annulation, la protection contre une révision
obsolète et la vérification d’un retrait après un HTTP 408.

Après revue de la disposition, les actions affichent « Tout décocher » et
« Retirer du catalogue ». Les boutons du scan et du lot gardent leurs libellés
complets sur une ligne à 320, 390 et 430 px en français et en anglais. Le
test vérifie aussi que décocher toutes les fiches laisse le catalogue intact.
