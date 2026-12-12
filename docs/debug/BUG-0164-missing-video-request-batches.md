# BUG-0164 — Retrait macOS des grands lots de vidéos manquantes

Signalé le 12 décembre 2026 sur macOS 0.7.18 avec un Raspberry Pi sous
serveur 0.7.12. Le panneau confiait toute la sélection à une seule requête.
Un lot de 612 avait déjà dépassé le délai sur ce serveur dans
[BUG-0158](BUG-0158-missing-video-batch-timeout.md). Le nettoyage du catalogue
sur le Pi a abouti en utilisant l’API par lots de 70 fiches au maximum.

Le client utilise maintenant des lots de cette taille et actualise la révision
de la liste entre eux. Voir [ADR-0060](../architecture/decisions/ADR-0060-missing-video-request-batches.md).

Le parcours Chrome avec catalogue fictif a vérifié le retrait de 158 fiches
en trois requêtes, la protection des révisions et la vérification après un
délai dépassé.
