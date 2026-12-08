# BUG-0158 — Délai de réponse lors du retrait groupé

Observé le 7 décembre 2026 sur un Raspberry Pi avec le serveur 0.7.12. La
requête de retrait de 612 fiches a renvoyé un statut HTTP 408. La transaction
a été validée malgré l’expiration de la réponse.

La comparaison de la base avec une sauvegarde SQLite cohérente a confirmé
le retrait des 612 identifiants visés, zéro fiche manquante restante et
2 541 fiches disponibles avant et après.

Le panneau de retrait groupé relit le catalogue à la suite d’une réponse
interrompue. Il indique si les fiches ont disparu de la liste des vidéos
manquantes. La lecture de contrôle ne renvoie aucune écriture.

Régression vérifiée dans Chrome avec un catalogue fictif. Le test fait
renvoyer un 408 après la suppression, puis vérifie la mise à jour de la
liste, le message et le nombre inchangé de requêtes d’écriture.
