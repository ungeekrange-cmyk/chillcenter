# ADR-0053 — Téléchargement de fichiers sur le web en HTTP

La demande du 6 décembre 2026 autorise le téléchargement sur l’origine HTTP
locale. Cette décision complète [l’ADR-0046](ADR-0046-offline-downloads.md).

En HTTP, le client web prépare la sélection avec le plan existant. Le navigateur
enregistre une pièce jointe par vidéo. Pour une saison ou une série, la fiche
présente la liste des fichiers à enregistrer, avec leurs tailles. Les fichiers
enregistrés sont lisibles hors connexion dans une application locale compatible.

Le serveur annonce `browser_downloads`. Le nouveau formulaire POST exige une
origine de même adresse et une version issue du plan. Le serveur lit uniquement
la vidéo indexée, réutilise les contrôles de chemin et de version et transmet les
octets par blocs. Le nom de la pièce jointe contient seulement le nom du fichier,
encodé pour l’en-tête HTTP. La limite de transferts et la protection pendant une
mise à jour s’appliquent aussi à ces flux. Aucun bail de lecture ni état de
visionnage n’est créé.

En HTTPS reconnu, les copies gérées dans Téléchargements continuent d’utiliser
OPFS et le service worker. Cette adresse permet de rouvrir Chill Center hors
ligne et d’utiliser les sous-titres externes enregistrés ainsi que la suppression
après visionnage. En HTTP, le navigateur et le système gèrent les fichiers
exportés. Les sous-titres intégrés restent dans la vidéo originale.
