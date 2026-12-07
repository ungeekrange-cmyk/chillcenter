# ADR-0057 — Choix TMDB automatique après le scan

Décision du 7 décembre 2026.

Après un scan réussi, l’enrichissement automatique du serveur recherche les
fiches disponibles qui n’ont ni identifiant TMDB, ni affiche personnalisée,
ni association de série manuelle. Une requête bornée sur le catalogue
prépare le lot. La file TMDB existante applique ensuite les résultats en
arrière-plan et suspend le traitement pendant la lecture.

La comparaison utilise le titre du film ou de la série, localisé ou
original, en ignorant accents, casse et ponctuation. Le type et l’année
lorsqu’elle est connue doivent correspondre. L’ordre du fournisseur départage
les résultats compatibles. Des titres identiques d’années différentes sans
année dans le fichier restent à valider. La recherche nettoyée de secours
s’applique lorsque la première réponse ne contient aucun titre compatible.

Les fiches déjà associées et les corrections concurrentes restent protégées
par la vérification de révision existante. Le format de l’API de recherche
manuelle reste compatible.
