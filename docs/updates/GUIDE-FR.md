# Versions et mises à jour

**Français** | [English](GUIDE-EN.md)

La release Mac `mac-v0.7.16` fournit Mac0.7.16/build26 ; `server-v0.7.14` publie serveur0.7.14 et `web-v0.7.21` publie web0.7.21 séparément. Les thèmes0.7.1 restent dans `v0.7.3`. La publication ne réalise aucune installation directe sur un serveur existant.

## Quatre composants

| Composant | Version source | Tag de release | Installation |
| --- | --- | --- | --- |
| Mac Apple Silicon | `versions.json.mac` | `mac-vX.Y.Z` | DMG manuel ; vérification au lancement et « Installer maintenant » au clic |
| Serveur Linux | `versions.json.server` | `server-vX.Y.Z` | Installateur administrateur local, service non-root |
| Client web/PWA | `versions.json.web` | `web-vX.Y.Z` | Fichiers statiques sur le serveur, sans remplacer son binaire |
| Ambiances | `versions.json.themes` | `themes-vX.Y.Z` | Pack de données et images, sans reconstruire l’application |

L’API unique reste `/api/2026-10-14` ; `/api/v1` est supprimé depuis le serveur0.7.1.
Les versions produit ne sont
pas des versions d’API. Le pack comporte aussi ses versions de format et de
renderer. Voir [le calendrier des thèmes](../../themes/README.md).

## Configuration

La carte **Versions et mises à jour**, dans Général, affiche les versions
réellement installées du client, du serveur, des ambiances et de l’API. Le Mac
montre également la version web installée sur le serveur. Un ancien serveur
reste utilisable : seules les commandes de mise à jour non supportées sont désactivées.

- Manuel : aucune vérification planifiée ; bouton Vérifier maintenant.
- Vérification automatique : contrôle selon l’heure choisie, sans installation.
- Installation automatique : contrôle puis installation d’une publication signée
  compatible. Ce choix n’existe pas pour le Mac.

Par défaut, serveur/web/ambiances sont automatiques à **02:00 locale du serveur**.
Le fuseau est celui du système Linux, pas celui du navigateur. Une seule tentative
planifiée par date locale évite les doublons lors du changement d’heure. Le Mac
vérifie lorsque l’application est ouverte ; l’installation explicite installe et
redémarre sans second dialogue. Il n’existe pas de tâche Mac cachée
qui s’exécute application fermée.

Le catalogue reste utilisable pendant les vérifications/téléchargements. Les
lectures et travaux actifs diffèrent l’installation ; aucun bouton du LAN ne
permet de les interrompre de force. Après une mise à jour web, recharger la page
pour utiliser la nouvelle interface ; un onglet déjà ouvert conserve ses ressources
de version précédente. Le changement des ambiances est détecté en arrière-plan.

## Installation et confiance

Une installation 0.7 initiale est nécessaire pour activer le nouveau mécanisme :
le client 0.6 ne peut pas s’ajouter silencieusement une clé de confiance.
Les artefacts comprennent manifeste signé, signature et provenance.
Vérifier avant exécution ; ne pas utiliser `curl | sudo sh`.

Les scripts inspectables sont [install-server.sh](../../scripts/install-server.sh),
[install-web.sh](../../scripts/install-web.sh) et
[install-themes.sh](../../scripts/install-themes.sh). Le premier refuse de
remplacer une installation existante et exige explicitement la localisation de
la bibliothèque, l’écoute et le nom TLS. Il ne monte ni ne modifie le NAS.
Les deux autres requièrent le helper déjà configuré et ne remplacent que leur
composant. Les unités et règles de privilèges sont décrites dans
[ENGINE.md](ENGINE.md). Les limites des tests y sont explicites.

Les paquets Mac restent signés ad hoc, non notariés : une signature de mise à
jour vérifie la provenance des octets mais ne constitue pas une notarisation Apple.
La clé publique de release est [release.pub](../../updates/release.pub), identité
`18FD790B48C202F8`. La clé privée n’est jamais distribuée ni conservée dans Git.

### Télécharger et vérifier

Utiliser les archives complètes de distribution : mac-v0.7.16 pour Mac, server-v0.7.14 pour le serveur, web-v0.7.21 pour le web, avec thèmes0.7.1 dans v0.7.3, pas le ZIP des sources
généré automatiquement par GitHub. Télécharger le `.minisig` correspondant à
chaque archive. Vérifier avec Minisign installé indépendamment et la clé
publique fixée ci-dessous ; une clé contenue dans l'archive téléchargée ne
suffit pas, à elle seule, à établir la confiance.

```sh
minisign -Vm Chill-Center-server-0.7.14-linux-aarch64.tar.gz \
  -P 'RWT4AsJIC3n9GIPorIeouS7Ycc5ROkeCsMXypDtOGnikR2Jvm6cuxeQA'
tar -xzf Chill-Center-server-0.7.14-linux-aarch64.tar.gz
```

Même vérification pour le DMG Mac, le ZIP d'installation web et celui des thèmes
en adaptant le nom. La distribution Mac 0.7.16 est réservée à Apple Silicon et
**nécessite macOS 15 Sequoia minimum**. Les dépendances utilisent des entrées
Sequoia figées, et les 51 minima Mach-O ont été vérifiés. Les essais physiques
sur macOS 15/26 restent non réalisés ; les contrôles statiques ne les remplacent
pas. Historique : le DMG 0.7.2 exigeait macOS 27+, malgré son minimum Rust 13.0.
Ne pas simplement abaisser Info.plist pour contourner un minimum. La release
fournit aussi les sources correspondantes et recettes du lecteur, dont FFmpeg
sous GPL-3.0-or-later, avec leurs signatures et licences.
Les [prérequis complets](../../README.md#prérequis-dinstallation) distinguent
utilisation du paquet et compilation ; aucun Homebrew n’est requis à l’exécution.
Ouvrir le DMG, quitter l'ancienne application, puis glisser **Chill Center** sur
le raccourci **Applications**. Éjecter le disque et ouvrir l'app depuis Applications.
Garder l'ancien bundle pour un retour arrière local. Cette première installation
est manuelle, pas une mise à jour depuis v0.6. Le `.app.tar.gz` signé reste le
contenu utilisé par l'updater interne : le DMG ne change ni clé de confiance,
ni consentement, ni protocole de mise à jour.

L'archive serveur contient les deux binaires ARM64, le manifeste signé/la clé
publique, `scripts/` et `deploy/updates/`. Conserver cette arborescence. Une
installation Linux neuve requiert un OS ARM64 64 bits utilisant glibc, systemd,
Python 3.10+, Minisign, curl, Bash, tar et les outils Linux standards.
Les binaires 0.7.14 ont un minimum glibc 2.28 selon leur provenance ; ce seul
minimum ne garantit pas la compatibilité de l’OS et de ses unités systemd.
Debian 13 est la configuration réelle vérifiée ; OS ARM32 et musl ne sont pas
couverts par ce paquet. Prévoir les droits administrateur, une horloge synchronisée,
du stockage local pour données/sauvegardes/slots et une bibliothèque lisible
déjà montée ; le helper ne monte aucun stockage. Le serveur ne requiert ni
FFmpeg/libmpv ni serveur SQLite séparé. Examiner le script, puis le lancer
depuis la racine extraite avec
ses propres chemins absolus et réglages LAN :

```sh
sudo ./scripts/install-server.sh \
  --server "$PWD/chill-server" --updater "$PWD/chill-update" \
  --release-pub "$PWD/release.pub" --manifest "$PWD/server-manifest.json" \
  --manifest-signature "$PWD/server-manifest.json.minisig" \
  --version 0.7.14 --library /absolute/read-only-library \
  --listen LAN_ADDRESS:8443 --tls-name LAN_DNS_OR_IP
```

Remplacer les exemples ; aucune adresse du foyer n'est intégrée. **Ne pas
lancer ce bootstrap sur une installation existante.** La migration d'un ancien
serveur nécessite une sauvegarde administrateur et une installation préparée
séparément.

Après installation vérifiée du serveur/helper 0.7, vérifier puis extraire le
ZIP d'installation web ou thèmes et lancer avec sudo son script inspectable
`scripts/install-web.sh` ou `scripts/install-themes.sh`. Ces wrappers récupèrent
le flux signé correspondant et refusent les travaux actifs ; ils ne remplacent
ni le binaire serveur ni sa configuration. Le ZIP de contenu inclus peut être
conservé pour audit ; le wrapper n'accepte pas de chemins locaux ou d'URL de
release arbitraires.

## Publication par le mainteneur

Avant publication : revue indépendante, tests, source propre committée, paquets
et licences vérifiés. Incrémenter le composant dans `versions.json` et réserver
sa séquence strictement croissante dans [sequences.json](../../updates/sequences.json).
Le script [component-release.mjs](../../scripts/component-release.mjs) vérifie les
reçus signés publiés sur le dépôt fixe et refuse une séquence égale/inférieure,
une collision de version ou une erreur réseau. Une date système corrigée ne peut
donc pas faire reculer la séquence. Il signe localement et ne publie rien lui-même.
Ne jamais modifier une release stable en place ; publier une nouvelle version.

Pour envoyer une release Mac signée sur GitHub, utiliser
[publish-macos-release.py](../../scripts/publish-macos-release.py) avec le dossier
des paquets et les notes de version. Le script reprend le brouillon et vérifie
chaque fichier déjà reçu par taille et SHA-256. Le délai s’applique à chaque
fichier et tient compte de sa taille.

L’acceptation de séquence est conservée après un échec d’installation. Un paquet
défectueux nécessite une nouvelle publication corrective ou une récupération
administrateur locale vérifiée, pas une désactivation des signatures. Conserver
les anciens paquets et sauvegardes privées. Sauvegarder la clé de signature hors
ligne ; sa perte interdit de signer de nouvelles mises à jour avec cette identité.

Références : [contrat](CONTRACT.md), [ADR0029](../architecture/decisions/ADR-0029-component-releases-updates.md),
[API tierce](../api/INTEGRATION-FR.md).


## Téléchargements hors connexion

Mac 0.7.16 et web 0.7.21 peuvent enregistrer des copies gérées dans Chill Center.
Sur le web, ce mode demande une adresse HTTPS reconnue. Depuis une adresse HTTP
locale, le serveur 0.7.13 ou ultérieur et le web 0.7.21 permettent d’enregistrer les fichiers
dans les téléchargements du navigateur. Les fiches de saison et de série
présentent les fichiers un par un.
[Notes de la version](../releases/REL-WEB-0.7.21.md).

## Accueil, collections et lecteur

Accueil remplace Toute la collection : Reprendre, Ajouts récents et Pour vous,
vingt éléments au maximum par rangée horizontale, séries regroupées. Reprendre
s'appuie sur une saison commencée mais inachevée. Les suggestions locales utilisent
les dernières entités vues datées ; les anciennes lectures restent sans date.
Les rangées vides sont masquées, la recherche et les catégories restent accessibles.

Jaquettes de saga/liste depuis les membres, recherche TMDB explicite ou import ;
appliquer confirme le choix sans changer les métadonnées des films. Gestion et
suppression visibles, confirmation nommée conservant les vidéos. Curseur masqué
avec les commandes pendant la lecture, rétabli au mouvement/pause/fermeture.

Résultat des contrôles de mise à jour affiché même sous focus ; anciennes cartes
retirées après changement de serveur. Le helper corrige le résumé illisible sous
UMask0077 par publication0640. Le nouveau helper est inclus et signé avec le
paquet serveur ; le mécanisme actuel ne remplace pas lui-même un ancien helper.
Une installation existante nécessite son remplacement administrateur vérifié,
sans réutiliser le wrapper réservé à la première installation. Publier n'effectue
aucune installation directe ni modification du Pi/NAS.

## Mac0.7.8 / server-web0.7.7

Reprendre : pourcentages issus du fichier, essais sous5 % écartés, épisodes vus/total de la saison, coche du film ou de la saison affichée avec fondu et glissement après sauvegarde. Aucun historique ou fichier NAS effacé.


Installation sur le Mac et le Pi vérifiée le9novembre2026 : Mac0.7.8/build18, serveur/web0.7.7, positions et notes conservées. Voir [REL-0.7.8](../releases/REL-0.7.8.md).


## Client web0.7.8 — 20novembre2026

Publié et installé via le mécanisme signé normal du Pi. Le verrou d’écran est récupéré après révocation pendant la lecture, avec essais bornés. Pause/arrêt/page cachée libèrent le verrou. HTTPS reconnu et support navigateur nécessaires ; les restrictions d’énergie restent prioritaires. Recharger un onglet ou rouvrir la PWA après mise à jour. [Notes](../releases/REL-WEB-0.7.8.md).


## Client web0.7.9 — lecture native et PWA

Publié et installé sur le Pi le20novembre2026. Reprises MP4/MKV et purge des images clés corrigées ; démarrage court puis cache en arrière-plan. PWA avec bouton Installer, icônes et aide adaptée ; HTTPS de confiance requis. Chrome et Vivaldi macOS vérifiés ; appareils physiques iPhone/Pixel à retester. [Guide PWA](PWA-FR.md) · [Notes](../releases/REL-WEB-0.7.9.md).

## Client web0.7.10 — sous-titres natifs

Publié et installé sur le Pi le20novembre2026. Pistes texte MKV et fichiers SRT/VTT/ASS/SSA externes sous bail ; langue/Off et sauts contrôlés. Bouton Installer retiré. Aucune modification HTTPS/DNS ou confiance système. Recharger le client. [Notes](../releases/REL-WEB-0.7.10.md).

## Server 0.7.8 / web 0.7.11

Serveur 0.7.8/séquence9 et web 0.7.11/séquence12 publiés et installés sur le Pi le 20 novembre 2026. Lecture fraîche vue/terminée à zéro ; reprise partielle et transfert en cours conservés. Sous-titre unique sans langue sélectionné si souhaité, Off respecté. Mac 0.7.8 compatible sans nouveau paquet Mac. Recharger les onglets. Identité, historique, notes et NAS conservés.

[Serveur / Server](../releases/REL-SERVER-0.7.8.md) · [Web](../releases/REL-WEB-0.7.11.md).

## Web 0.7.12

Web 0.7.12 affiche l’icône Chill Center dans l’onglet et a été installé sur le Pi le 21 novembre 2026. Rechargez la page. [Notes](../releases/REL-WEB-0.7.12.md).
