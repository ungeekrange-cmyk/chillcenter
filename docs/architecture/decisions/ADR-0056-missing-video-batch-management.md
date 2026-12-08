# ADR-0056 — Retrait groupé des vidéos manquantes

Décision du 7 décembre 2026.

Configuration → Bibliothèque regroupe les fiches signalées manquantes dans un
panneau commun au Web et à macOS. Le chargement commence à l’ouverture du
panneau. Les pages chargées doivent partager une même révision. La recherche
porte sur le titre et le chemin relatif. La sélection couvre tous les
résultats du filtre, y compris les pages suivantes, dans la limite de 1 000
fiches par lot prévue par le serveur.

La confirmation affiche le nombre de fiches et les données de catalogue
associées au retrait. La requête reprend la révision affichée. Une liste qui
a changé impose une actualisation et une nouvelle confirmation. Les
fichiers du NAS restent intacts.

Si la réponse est interrompue, l’interface relit la liste pour vérifier le
statut des fiches sélectionnées. Toute nouvelle tentative vient de
l’utilisateur.
