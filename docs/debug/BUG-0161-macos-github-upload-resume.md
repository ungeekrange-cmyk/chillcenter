# BUG-0161 — Reprise de l’envoi macOS sur GitHub

Le 8 décembre 2026, le script de publication appliquait un délai de dix
minutes au lot macOS entier, dont une archive de sources d’environ 283 Mio.
Le transfert continuait près de la limite. Le processus parent a été
suspendu pour permettre au transfert déjà engagé de se terminer.

Le nouvel outil [publish-macos-release.py](../../scripts/publish-macos-release.py)
envoie un fichier à la fois avec un délai calculé selon sa taille. Une
interruption entraîne une lecture de l’inventaire distant. Les fichiers
reçus sont validés par taille et SHA-256. Seul un emplacement d’envoi
vide dans un brouillon peut être nettoyé pour une nouvelle tentative.
Une différence sur un fichier complet interrompt la publication.
[Contrat GitHub des fichiers de release](https://docs.github.com/en/rest/releases/assets#upload-a-release-asset)

Les quatre tests passent, dont la perte de réponse après réception et la
protection d’un paquet déjà reçu. Le nouvel outil a repris le brouillon
macOS 0.7.16 et vérifié les dix fichiers publiés.
