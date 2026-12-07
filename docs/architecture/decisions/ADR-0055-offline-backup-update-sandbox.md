# ADR-0055 — Sauvegarde hors ligne sous le service de mise à jour

La sauvegarde d’une installation valide vérifie l’identité, les permissions
et les parents de la racine locale sans remettre ses modes en conformité.
Elle prend le même verrou exclusif que le serveur avec un descripteur en
lecture seule lorsque le verrou existe. Lors d’une sauvegarde locale d’une
racine préparée sans verrou, le chemin historique de création privée du
verrou reste disponible.

La copie de la base et de son WAL est faite sous le verrou. SQLite ouvre
les copies dans une zone temporaire privée du dossier de sauvegarde et
vérifie la base de destination. Seuls les fichiers de la sauvegarde terminée
entrent au manifeste. La racine, la base source, le TLS et les montages vidéo
restent protégés par le sandbox.

Le service réclame chaque échéance au moment de la traiter. Il consigne
l’échec d’une installation et continue vers le composant suivant.
L’approbation locale d’une éventuelle récupération et les règles de
signature restent celles de
[l’ADR-0029](ADR-0029-component-releases-updates.md).
