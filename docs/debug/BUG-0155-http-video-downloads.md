# BUG-0155 — Téléchargements web sur l’adresse HTTP du LAN

Sur le web 0.7.19 et le serveur 0.7.12, depuis une adresse HTTP du réseau local,
l’action Télécharger renvoie vers HTTPS. Le navigateur réserve le service
worker et l’espace de fichiers privé utilisés par le mode hors connexion à un
contexte sécurisé. Le serveur exigeait aussi HTTPS sur toutes ses routes de
téléchargement.

Le plan est disponible sous HTTP. Le nouveau formulaire de même origine
transmet la vidéo vérifiée au gestionnaire de téléchargements du navigateur.
Voir [ADR-0053](../architecture/decisions/ADR-0053-http-browser-downloads.md).

Les régressions couvrent la soumission par Chrome depuis une origine HTTP,
le nom et les octets de la pièce jointe, le refus d’une origine tierce ou
absente, la révision périmée et le maintien de la protection HTTPS des sessions
hors connexion.
