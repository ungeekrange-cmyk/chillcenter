# Serveur 0.7.14 · Recherche TMDB automatique / Automatic TMDB matching

## Français

Après un scan réussi, le serveur choisit le premier résultat TMDB compatible.
Il reconnaît les titres localisés et originaux, même lorsque les accents ou la
ponctuation diffèrent. L’année, lorsqu’elle est connue, doit correspondre. Les
homonymes de différentes années sans année dans le fichier restent à valider.
Les fiches déjà associées et les corrections manuelles sont conservées.

Le paquet inclut aussi le correctif de sauvegarde hors ligne et de planification
des mises à jour automatiques, ainsi que l’enregistrement des vidéos depuis le
client web 0.7.20 sur le réseau local en HTTP.

## English

After a successful scan, the server applies the first compatible TMDB result.
It recognises localized and original titles even when accents or punctuation
differ. A known release year must match. Same-title releases from different
years still require review when the file has no release year. Existing matches
and manual edits are preserved.

This package also fixes offline backup and automatic update scheduling, and
supports browser downloads over local HTTP with web client 0.7.20.
