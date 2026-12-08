# Suppression par lot des vidéos manquantes / Bulk removal of missing videos

## Français

Dans Configuration → Bibliothèque → Vidéos manquantes, cherchez par titre
ou chemin et sélectionnez les fiches à retirer. Tout sélectionner couvre
les résultats sur toutes les pages du filtre, jusqu’à 1 000 fiches par lot.
La confirmation affiche le nombre de fiches. Le retrait concerne le
catalogue et ses données associées. Les fichiers du NAS sont conservés.

Le client vérifie la liste si la réponse du serveur dépasse son délai.
La release fournit macOS 0.7.17 (build 27), le Web 0.7.22 et le serveur
ARM64 0.7.15. Le paquet serveur utilise le même contrat de retrait groupé.

## English

In Settings → Library → Missing videos, search by title or path and select
the entries to remove. Select all includes matches across every page of the
filter, up to 1,000 per batch. Confirmation shows the entry count. Removing
an entry clears it and its associated data from the library. Files on the
NAS are kept.

The client checks the list if the server response times out. This release
ships macOS 0.7.17 (build 27), web 0.7.22 and server 0.7.15 for ARM64.
The server package uses the same bulk removal contract.

## Distribution

Paquets du 8 décembre 2026 issus du commit
`4035f6664b797bb4a99d2d4dc735e45c286c7d90`. Les séquences signées sont 18
pour macOS, 16 pour le serveur et 23 pour le Web. GitHub a renvoyé les tailles
et empreintes attendues pour les 10 fichiers macOS, les 16 fichiers serveur
et les 6 fichiers Web. L’archive serveur cible Linux ARM64 avec glibc 2.28
ou ultérieure. Le DMG cible les Mac Apple Silicon sous macOS 15 ou ultérieur.
La publication s’est faite depuis le Mac.

[macOS 0.7.17](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/mac-v0.7.17) ·
[Serveur ARM64 0.7.15](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/server-v0.7.15) ·
[Web 0.7.22](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/web-v0.7.22)
