# BUG-0159 — Des résultats TMDB pertinents restent à valider

Le 7 décembre 2026, la configuration du Pi confirme que la recherche
automatique est activée et que son profil existe. Le catalogue contient
248 fiches disponibles sans correspondance ni verrou manuel. Ce comptage
ne permet pas de confirmer la cause de chaque fiche non enrichie.

L’ancien sélecteur ignorait le titre original, distinguait les accents et
rejetait plusieurs résultats de titre compatible. Le cas reproductible
échoue avec un premier résultat d’une autre année et un deuxième résultat
libellé autrement dont le titre original correspond exactement au fichier.

Le sélecteur prend le premier titre compatible suivant l’ordre de TMDB et
les remakes sans année discriminante restent à valider. Le lot est préparé
par une seule lecture bornée. Cette requête en lecture seule renvoie les
248 identifiants attendus sur le Pi.

Régression reproduite avant la correction, puis vérifiée après. Les suites
catalogue, domaine et serveur passent (350 tests exécutés, un ignoré), dont
la mise en file automatique, le choix du premier résultat et le contrôle
des correspondances déjà validées. Aucun enrichissement en production
n’a été lancé pendant la vérification.
