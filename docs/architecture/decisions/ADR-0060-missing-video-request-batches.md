# ADR-0060 — Requêtes de retrait limitées à 70 fiches

Décision du 12 décembre 2026.

Une sélection confirmée de vidéos manquantes est traitée par lots de 70
fiches au maximum. Chaque lot réutilise la transaction et le contrôle de
révision du serveur. Le client relit la liste pour obtenir la révision
suivante et vérifie que les entrées visées sont encore manquantes au même
chemin. Il indique l’avancement entre les lots.

Si une réponse expire, le client vérifie la liste avant de poursuivre.
Si le résultat reste indéterminé ou si la liste a changé, le client s’arrête,
affiche le nombre de fiches traitées et demande une actualisation.
Un lot confirmé reste acquis lorsqu’un lot suivant échoue.

Cette décision complète [ADR-0056](ADR-0056-missing-video-batch-management.md).
