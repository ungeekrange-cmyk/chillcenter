# ADR-0059 — Premier résultat TMDB

Décision du 12 décembre 2026.

Le scan et l’enrichissement serveur choisissent le premier résultat retourné
par la recherche TMDB, dans le même ordre que la liste du client. Une recherche
issue d’un nom de fichier tente la requête nettoyée de secours si la première
liste est vide. Une recherche saisie dans la fiche utilise le texte fourni.
Le choix manuel d’une autre proposition reste disponible dans la fiche.

L’action Forcer la reconnaissance sur le Web et macOS parcourt les fiches
sans référence TMDB, choisit la première proposition et réutilise la vérification
de révision de l’association existante. Une recherche vide laisse la fiche sans
association. Le scan conserve les critères d’éligibilité de la file serveur.

Cette décision remplace le classement et la validation automatique décrits
dans [ADR-0057](ADR-0057-tmdb-scan-match-order.md).
