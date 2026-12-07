# BUG-0157 — Installation automatique du serveur et du web

Le 7 décembre 2026, le Pi en serveur 0.7.12 et web 0.7.19 annonçait
serveur 0.7.13 et web 0.7.20 comme disponibles. Les deux releases GitHub
sont publiques. Leurs 22 fichiers correspondent par taille et SHA-256 aux
paquets signés, et les deux signatures de manifeste sont valides.

À 02:00, le journal du service a enregistré `offline server backup failed`.
L’unité effective protège le stockage en lecture seule hors de `updates`
et `backups`. Le serveur ouvrait le verrou de données en lecture-écriture
et changeait les permissions de la racine avant la sauvegarde. Ces deux
opérations exigent l’écriture sur des chemins protégés. Le détail de
l’erreur du sous-processus reste indisponible dans ce journal.
Voir [BUG-0146](BUG-0146-updater-offline-backup-sandbox.md).

Le planificateur marquait également les composants dus ensemble. L’erreur
serveur quittait le cycle avant de traiter le web déjà marqué.
L’interface pouvait ensuite afficher la version disponible en priorité
sur le résultat d’installation.

Le correctif prend le verrou existant par un descripteur en lecture seule et
construit la copie SQLite dans le dossier de sauvegarde. Le planificateur
admet les composants l’un après l’autre et continue après un échec consigné.
L’interface affiche l’échec en laissant une relance disponible quand le
service a déjà vérifié le paquet. Les protections d’origine, les
signatures et la règle anti-retour restent applicables.
