# Configuration simplifiée / Simpler settings

## Français

Configuration s’ouvre sur Bibliothèque et répartit les réglages en six
rubriques. La recherche couvre toutes les rubriques et ouvre les volets
pertinents. Le scan et la sélection par lot des vidéos manquantes sont
visibles dès l’ouverture. Les doublons, les épisodes absents des saisons
et les sagas à un seul titre sont dans Autres signalements.

**Tout décocher** efface la sélection. **Retirer du catalogue** supprime
les fiches cochées après confirmation et conserve les fichiers sur le NAS.
Les boutons de ces actions restent côte à côte sur le Web mobile.

Versions de cette livraison : macOS 0.7.18 (build 28) et Web 0.7.23.
Le serveur compatible reste en 0.7.15 et les thèmes en 0.7.1.

## English

Settings opens to Library and groups options into six sections. Search
covers all sections and expands matching panels. The scan and bulk tools
for missing videos are visible on entry. Duplicates, gaps in seasons and
single-title sagas are available under Other findings.

**Uncheck all** clears the selection. **Remove from catalogue** removes
the checked entries after confirmation and preserves the NAS files.
The two buttons stay side by side on mobile web.

This release covers macOS 0.7.18 (build 28) and Web 0.7.23. Server 0.7.15
and themes 0.7.1 remain compatible.

## Distribution

Paquets du 8 décembre 2026 issus du commit `f74295141ae4b4585eb47abd5f38c41f1e185e1f`.
Séquence signée macOS 19 et Web 24.
Les tailles et empreintes des fichiers GitHub ont été comparées aux paquets
locaux signés. Le DMG cible les Mac Apple Silicon sous macOS 15 ou ultérieur.
Le paquet Web est distribué via GitHub pour le mécanisme de mise à jour.

Dans un catalogue de test avec le client Web 0.7.23 et le serveur 0.7.15
sur loopback, le retrait a supprimé 235 fiches sélectionnées. Un autre
titre manquant, deux titres disponibles et tous les fichiers ont été
conservés. Annuler la confirmation et décocher le lot n’ont envoyé aucune
requête de retrait. Le transport natif macOS a aussi retiré 235 fiches
via HTTPS sur le même serveur local, après recréation du catalogue de test.

The Web 0.7.23 client removed 235 selected entries from a test catalogue
using server 0.7.15 on loopback. Another missing entry, two available
titles and all files were preserved. Cancelling and unchecking the batch
did not send a removal request. The native macOS transport also removed
235 entries over HTTPS after the test catalogue was recreated.

[macOS 0.7.18](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/mac-v0.7.18) ·
[Web 0.7.23](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/web-v0.7.23) ·
[Serveur ARM64 0.7.15](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/server-v0.7.15)
