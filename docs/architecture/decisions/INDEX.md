# Index des décisions techniques

[ADR-0050](ADR-0050-shared-viewing-library-and-playback.md) — séance à deux, bilan de la bibliothèque, téléchargement de la suite et repères de lecture.

[ADR-0049](ADR-0049-mobile-primary-navigation.md) — rubriques principales du client web mobile et accès conditionnel aux téléchargements.

[ADR-0048](ADR-0048-series-playback-continuity.md) — cible de lecture des séries et état vu au lancement de l’épisode suivant.

[ADR0047](ADR-0047-download-auto-delete-preference.md) : réglage global de suppression automatique dans Téléchargements et Configuration.

[ADR0046](ADR-0046-offline-downloads.md) : architecture approuvée pour les téléchargements web et Mac et la lecture hors connexion.

[ADR0045](ADR-0045-playback-start-state.md) : état initial de lecture distinct de l’historique durable et de la continuation transférée.


[ADR0043](ADR-0043-web-wake-lock-recovery.md) : récupération bornée du maintien éveillé web en lecture continue, complète ADR0036.

[ADR0042](ADR-0042-home-progress-controls.md), IMPLEMENTED_LOCAL,9 novembre2026 :
durées de conteneur bornées et en lecture seule, seuil5 %, compteurs de saison,
coche atomique de la saison affichée et retrait animé ; complète ADR0038 et
remplace la seule sélection position>0 de l’ADR0041 si la durée est connue.

[ADR0041](ADR-0041-home-resume-without-duration.md), IMPLEMENTED_LOCAL,
8 novembre 2026 : reprises héritées sans durée visibles dans l’Accueil,
progression mesurée facultative et retrait de la navigation En cours redondante.
Remplace les seuls points concernés des ADR0035/0038 ; pas de déploiement implicite.

[ADR0040](ADR-0040-pi-durable-backup-budget.md), IMPLEMENTED_DETAIL,
8 novembre 2026 : sauvegarde hors ligne bornée à 15 minutes et unité helper
à 30 minutes, sans changement des contrôles de durabilité, confiance ou droits.

[ADR0039](ADR-0039-mac-one-click-updates.md), ACCEPTED_BY_USER_CHANGE_REQUEST,
8 novembre 2026 : contrôle Mac au lancement, version/vérifier/installer et icône
d'installation au clic sans seconde confirmation ; remplace la partie Mac de
l'ADR0029 et récupère les vérifications interrompues sous verrou OS.

[ADR0034](ADR-0034-macos15-media-build.md), PROPOSED implementation,21octobre2026 :
cible macOS15+ approuvée, entrées multimédias Sequoia isolées/épinglées, minimum
contrôlé avant signature; exécution physique15/26 à distinguer du build.
[ADR0035](ADR-0035-measured-resume-view.md), PROPOSED implementation,21octobre2026 :
catégorie En cours>=5%, barres/pourcentages mesurés, durée au premier lancement,
lecture groupée indépendante des deltas catalogue, pas de déploiement Pi implicite.

[ADR0033](ADR-0033-durable-manual-operator.md), IMPLEMENTED_DETAIL,21octobre2026 :
BUG0128, verrou hérité par les sauvegardes, supervision détachée/reçus durables
et récupération sérialisée. Aucun Pi ou paquet publié modifié ; preuves isolées.

[ADR0032](ADR-0032-discovery-interface-enumeration.md), **ACCEPTED_BY_USER**,
21octobre2026 : exception AF_NETLINK au filtre du service pour la découverte,
nécessité prouvée par deux probes isolés ; sauvegarde/mise à jour explicitement
autorisées, exécution encore à prouver dans le dossier de livraison.

[ADR0031](ADR-0031-single-canonical-api.md), PROPOSED implementation,20octobre2026 :
demande explicite de supprimer les anciens alias et ne servir que2026-10-14 ;
migration des appels/URL locales sans perte de cache, compatibilité web à prouver.

[ADR0030](ADR-0030-lan-server-discovery.md), USER_APPROVED_SCOPE,20octobre2026 :
découverte mDNS bornée Mac/serveur0.7.1, connexion HTTPS et validation de confiance
inchangées, saisie manuelle cachée derrière un lien de secours.

[ADR0029](ADR-0029-component-releases-updates.md), **ACCEPTED R2**, 19 octobre 2026,
propriétaire `/root` : versions indépendantes Mac/serveur/web/thèmes, packs
déclaratifs et mises à jour signées/planifiées. Nouvelle frontière de confiance
validée explicitement par le [gate utilisateur R2](../../gates/G-ADR-0029-R2.md).
La clé privée reste hors Git ; l'acceptation de conception n'est pas une
approbation de publication ou de déploiement. Révision R2 :
[revue indépendante approuvée sous réserve de validation utilisateur](reviews/ADR-0029-review-r2.md),
hash de l'ADR `f825a8f688ec326358d552d8f1155b5cb080d44730a1dc7dbf79e56ebfcedcd7`.

[ADR0028](ADR-0028-web-mp3-fallback.md) ([EN](ADR-0028-web-mp3-fallback.en.md)), ACCEPTED_BY_USER_CHANGE_REQUEST,17octobre2026 : repli MP3 AVI vers AAC dans le Worker FFmpeg web ; chemin natif conservé si accepté, plein écran mobile dans le geste, limite canvas iPhone explicite. Aucun transcodage serveur ou changement Mac/API.

[ADR0027](ADR-0027-mobile-content-and-iphone-playback.md), ACCEPTED_BY_USER_CHANGE_REQUEST,17octobre2026 : contenu mobile d'abord, recherche repliée, rail paysage et repli ManagedMediaSource iPhone ; reprise tactile respectant les pauses serveur. Réserves de validation physique conservées.

[ADR0026](ADR-0026-mobile-web-presentation.md) ([EN](ADR-0026-mobile-web-presentation.en.md)), ACCEPTED,17octobre2026 : présentation smartphone web approuvée R1, navigation basse et plein écran/paysage selon capacités réelles ; calcul virtuel cohérent, aucun client Mac, serveur, API ou NAS modifié.

[ADR0024](ADR-0024-artwork-content-deduplication.md), ACCEPTED,16octobre2026 : pool privé d'affiches à liens physiques, chemins/cache hors ligne/budget logique historiques conservés ; migration explicite et réversible, pas de SQLite ou web modifié. Proposition revue indépendamment APPROVED ; source f980355 code/sécurité APPROVED_SCOPED avant migration réelle complète.

[ADR0021](ADR-0021-multiple-library-locations.md), [ADR0022](ADR-0022-paused-playback-retains-buffer.md), [ADR0023](ADR-0023-series-spelling-canonicalization.md),16octobre2026 : bibliothèques multiples/addition compatible, pause gardant moteur/tampon et canonicalisation des variantes de séries. Autorité : demandes utilisateur explicites ; preuves exactes dans le lot Configuration, pas une preuve de déploiement Pi.

[ADR-0020](ADR-0020-local-title-recommendations.md), IMPLEMENTED_DETAIL,16octobre2026 : recommandations fiche/conseil en rails, séries regroupées par identité sans épisodes, correspondances genres/réalisation/distribution calculées dans le miroir ou fournies au CLI sur demande explicite ; API historique et web installé conservés.

[ADR-0019](ADR-0019-explicit-series-selector.md), IMPLEMENTED_DETAIL,2026-10-15 : `selector=key` facultatif pour les nouvelles clés de séries ; titre historique par défaut sans préfixe réservé, aucune modification de l'ancien web. Remplace seulement la sélection implicite de l'ADR-0015-series-season-identity pour préserver l'API existante.

[ADR-0014](ADR-0014-background-catalog-deltas.md), ACCEPTED, 2026-10-15, `/root` : remplace le transfert complet/contrôle synchrone de l’ADR-0013 ; curseurs persistants, deltas et transfert détaché. Revue indépendante APPROVED sur11aa529.

[ADR-0015](ADR-0015-series-season-identity.md), ACCEPTED_SCOPED, 2026-10-15, `/root` : identité de série indépendante du titre, sources homonymes, métadonnées/affiches de saison séparées. Revue finale indépendante APPROVED_SCOPED sur11aa529.

[ADR-0013](ADR-0013-client-catalog-mirror.md), ACCEPTED,14octobre2026 : miroir SQLite et affiches persistées, API additive, opérations lecteur séparées ; revues indépendantes exactes APPROVED sur07358f7/7a0f480, réserve P2 nettoyage serveur documentée.

[ADR-0012](ADR-0012-client-player-and-collection-pages.md), IMPLEMENTED_DETAIL,14octobre2026 : plein écran initial réglable parMac, panneau droit intégral, collections et sélection par vignettes en pages. Correction utilisateur directe ; aucun changement moteur/serveur/API. Voir la release REL-MAC-UI-PANELS-001 pour les preuves, pas une validation visuelle humaine supposée.

Révision `CC-DOC-001`, 2026-10-13. Auteur et propriétaire : `/root`. Tous les ADR sont `ACCEPTED` par validation utilisateur de CC-DOC-001, sans prédécesseur ni successeur. La preuve est [G-02](../../gates/G-02-CC-DOC-001.md) ; les hashes historiques de revue portent sur la proposition approuvée. Les hash exacts de revue figurent dans les rapports.

| ID | Décision proposée | Exigences | Statut |
| --- | --- | --- | --- |
| [ADR-0001](ADR-0001-linux-rust.md) | Service Linux Rust, installation native et client distinct | F-01–04 | ACCEPTED |
| [ADR-0002](ADR-0002-data-identity.md) | SQLite locale, états par profil, UUID stables | F-05–06, F-14, F-16 | ACCEPTED |
| [ADR-0003](ADR-0003-playback-lease.md) | Bail exclusif et transfert confirmé | F-06–08, F-12–13 | ACCEPTED |
| [ADR-0004](ADR-0004-native-player.md) | Tauri conservé, lecteur libmpv intégré et transport Rust | F-02–03, F-09–11, F-22 | ACCEPTED |
| [ADR-0005](ADR-0005-https.md) | Confiance initiale et rotation TLS, exception après expiration | F-18–19 | ACCEPTED |
| [ADR-0006](ADR-0006-portable-import.md) | Archive portable JSON/affiches et import atomique | F-16–18 | ACCEPTED |
| [ADR-0007](ADR-0007-client-ai.md) | IA sur Mac, plans validés et appliqués par le serveur | F-14–15, F-18 | ACCEPTED |

Déclencheurs : frontière serveur/client, persistance, identité, contrat de session, dépendance native, chiffrement/exception, migration et fournisseur externe. Le calendrier et les palettes statiques sont des règles fonctionnelles déjà approuvées, documentées dans l'architecture, sans ADR distinct supplémentaire.

Après acceptation, changer une décision par un nouvel ADR avec `supersedes`, pas par une réécriture. Invalider les stories ou preuves qui consomment une décision modifiée.

Complément d'implémentation, distinct des sept décisions approuvées en G-02 : [ADR-0008](ADR-0008-bounded-media-io.md), `IMPLEMENTED_DETAIL`, I/O NAS bornées et ouverture par descripteurs, CC-PLAY-001. Ne remplace aucun ADR accepté ; pas de nouvelle validation utilisateur revendiquée.

[ADR-0009](ADR-0009-archive-validation.md), IMPLEMENTED_DETAIL : validation ZIP/images et application portable transactionnelle, revues indépendantes locales126da0a favorables. Aucun changement de l'ADR-0006 accepté ni nouvelle validation utilisateur supposée.

[ADR-0010](ADR-0010-client-playback-cache.md), ACCEPTED, CC-CACHE-002,2026-10-14, propriétaire/auteur/root : cible60 s avant/environ30 s arrière, défaut128/64 Mio, réglages locaux bornés16–512/0–256 Mio ; durée arrière variable. Supersedes: budgetclient§10ARCHITECTURE et preuves mémoireclient64Mio, pas ADR-0004 ; superseded_by:NONE. Revue initialeADR CHANGES_REQUESTED conservée, nouvelle revue/root/pi_integration_gate APPROVED624f244 ; [gate](../../gates/G-DEV-CC-CACHE-002.md), anciennes preuves client STALE pour ce delta.

[ADR-0011](ADR-0011-date-versioned-api.md), ACCEPTED, CC-API-2026-10-14,2026-10-14, auteur/propriétaire/root : base HTTPS `/api/2026-10-14`, alias v1 commun et OpenAPI/guide tiers. Supersedes/superseded_by:NONE/NONE ; revue indépendante APPROVED, proposition0a confirmée inchangée à9277ac4, [gate](../../gates/G-DEV-CC-UX-API-001.md). Demande utilisateur explicite, aucune modification des garanties TLS ou de l'absence d'authentification LAN.

[ADR-0014](ADR-0014-web-client-pwa.md), PROPOSED, CC-WEB-001, 2026-10-14, auteur/propriétaire/root, branche `codex/web-pwa` : client web PWA servi par le serveur (même origine), calcul vidéo côté navigateur, delta serveur minimal (dossier `web/` à côté du binaire, garde `Sec-Fetch-Site: same-origin`). Supersedes/superseded_by:NONE/NONE ; revue indépendante et validation utilisateur à obtenir, rien déployé. Voir [WEB-CLIENT](../WEB-CLIENT.md).

[ADR-0015](ADR-0015-web-playback-engine.md), PROPOSED, 2026-10-14, branche `codex/web-pwa` : moteur de lecture web sans dépendance (fetch/MediaSource, démux MP4 puis MKV en JS pur, le navigateur décode), à la demande « technologies stables et légères ». Complète ADR-0014, supersedes/superseded_by:NONE/NONE ; revue indépendante à obtenir.

[ADR-0016](ADR-0016-web-avi-xvid-decoder-evaluation.md), PROPOSED (évaluation seulement, aucune adoption), 2026-10-14, branche `codex/web-pwa` : coût d'un décodeur MPEG-4 ASP (Xvid) en WASM pour les AVI du client web ; recommandation A (message + client Mac) en attendant un spike chiffré. Supersedes/superseded_by:NONE/NONE.

**Renumérotation du client web (15 octobre 2026, après fusion de `codex/player-streaming`)** : la branche Mac avait déjà publié ADR-0012 (pages lecteur/collections) et ADR-0013 (miroir catalogue). Les ADR du client web, créés comme 0012, 0013 et 0014, sont devenus **ADR-0014** (client web PWA), **ADR-0015** (moteur de lecture) et **ADR-0016** (évaluation du décodeur Xvid). Les rapports de revue `docs/reviews/web-pi-deploy-*` sont conservés verbatim et citent encore les anciens numéros : ADR-0012 = ADR-0014, ADR-0013 = ADR-0015, ADR-0014 = ADR-0016 dans ces rapports.

[ADR-0017](ADR-0017-web-client-standard-https-port.md), PROPOSED, 2026-10-15, branche `codex/web-pwa` : client web sur le port HTTPS standard par redirection réseau 443 → 8443 sur le Pi, le contrôle `Host` du serveur acceptant aussi le port par défaut ; écarte un second listener (capacité réseau pour le service) et le déplacement du serveur (casse les clients Mac). Complète ADR-0014 et ADR-0005.

[ADR-0018](ADR-0018-web-client-plain-http-listener.md), PROPOSED, 2026-10-15, branche `codex/web-pwa` : écoute HTTP non chiffrée optionnelle (`http_listen`) pour que les autres membres de la maison ouvrent le client web sans rien installer ; refus de l'autorité privée par l'utilisateur, pas de domaine ; garde d'origine consciente du schéma ; risques de confidentialité acceptés et bornés au réseau local. Complète ADR-0005 et ADR-0017.

[ADR-0019](ADR-0019-web-client-catalog-mirror.md), PROPOSED, 2026-10-15, branche `codex/web-pwa` : miroir local du catalogue côté navigateur (IndexedDB), synchronisation par différence en arrière-plan sur les routes d'instantané déjà publiées (API `2026-10-14` inchangée), cache d'affiches, URL de fichiers versionnées ; mesures : visite suivante 22 ms. S'appuie sur ADR-0013 et ADR-0014.

[ADR-0020](ADR-0020-web-audio-transcode-to-aac.md), PROPOSED, 2026-10-15, branche `codex/web-pwa` : audio AC-3/E-AC-3/DTS/TrueHD converti en AAC dans le navigateur (FFmpeg LGPL en WebAssembly, Worker), le serveur ne transcode rien ; corrige l'absence de son (BUG-0071). Complète ADR-0015 et ADR-0016.
[ADR0025](ADR-0025-web-shared-ui-parity.md), ACCEPTED,17octobre2026 : interface commune Mac/web, adaptateurs navigateur dédiés, deltas et récupération CAS ; IA explicitement exclue du web, API et Pi inchangés.
[ADR-0036](ADR-0036-playback-only-wake-lock.md), implémenté localement, 6 novembre 2026 :
maintien éveillé lié à la lecture effective uniquement sur web/macOS, limites HTTPS
et politiques OS explicites ; complète ADR-0004 et ADR-0015.

[ADR-0037](ADR-0037-collection-cover-selection.md), implémenté localement,
7 novembre 2026 : jaquettes explicites depuis un membre ou TMDB, jetons bornés,
actions de gestion visibles et confirmation de suppression.

[ADR-0038](ADR-0038-home-shelves.md), implémenté localement,7 novembre2026 :
Accueil personnel, trois rangées horizontales de20, reprise par saison,
suggestions locales depuis les derniers visionnages datés.

[ADR0044](ADR-0044-web-native-subtitles.md), candidat implémenté,20novembre2026 :
sous-titres texte MKV et fichiers externes sous bail, pistes vidéo natives,
seek/choix de langue sûrs ; retrait du bouton Installer du client web.

[ADR-0051](ADR-0051-persistent-series-subtitles.md), implémenté localement,
26 novembre 2026. Le choix des sous-titres est conservé localement par série
et profil après fermeture du client web ou Mac.

[ADR-0052](ADR-0052-collection-detail-management.md), implémenté localement,
1er décembre 2026. La gestion se fait dans la fiche du groupe, avec ajout en
ordre alphabétique et conservation des cartes visibles lors du défilement.

[ADR-0053](ADR-0053-http-browser-downloads.md), 6 décembre 2026.
Le navigateur enregistre les vidéos en pièces jointes sur l’origine HTTP locale.

[ADR-0055](ADR-0055-offline-backup-update-sandbox.md), 7 décembre 2026.
Sauvegarde depuis la racine en lecture seule et échéances indépendantes.

[ADR-0057](ADR-0057-tmdb-scan-match-order.md), 7 décembre 2026.
Prise en compte du rang TMDB parmi les résultats compatibles après un scan.

[ADR-0056](ADR-0056-missing-video-batch-management.md), 7 décembre 2026.
Sélection et retrait groupés des vidéos manquantes dans la bibliothèque.

[ADR-0058](ADR-0058-configuration-navigation.md), 8 décembre 2026.
Navigation de Configuration et regroupement des signalements dans Bibliothèque.

[ADR-0059](ADR-0059-tmdb-first-result.md), 12 décembre 2026.
Premier résultat TMDB pour l’association automatique.

[ADR-0060](ADR-0060-missing-video-request-batches.md), 12 décembre 2026.
Retrait confirmé des vidéos manquantes par requêtes limitées à 70 fiches.
