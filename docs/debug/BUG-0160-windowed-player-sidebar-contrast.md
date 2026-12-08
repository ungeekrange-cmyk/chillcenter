# BUG-0160 — Menu latéral illisible pendant la lecture en fenêtre

Signalé le 8 décembre 2026 sur macOS avec l’ambiance Noël claire. Le
lecteur en fenêtre substituait au fond de la barre latérale le fond du
catalogue. Les couleurs déjà appliquées au texte, à la sélection et aux
icônes restaient celles de la barre. Le navigateur exécute la même règle.

Le test de régression a mesuré un contraste de 1,03:1 sur un libellé de
Noël clair pendant la lecture. Le correctif conserve le fond prévu pour
la barre. Les libellés secondaires sont légèrement rapprochés de la couleur
principale pour améliorer aussi le contraste de Saint-Valentin claire.

Vérification en WKWebView macOS avec les huit ambiances et le thème par
défaut en clair et sombre. Vérification dans Chrome sur l’interface
partagée et le paquet Web compilé. La matrice contrôle le texte, les
icônes, la sélection, la limite entre la barre et le lecteur et le plein
écran. Sur le Web mobile, la vidéo utilise toute la largeur et la
navigation se masque pendant la lecture. Les essais utilisent un
catalogue et un état de lecture fictifs.

Le test existant de retour à la grille attendait des jaquettes depuis
l’Accueil et expirait aussi sur la version de référence. Il ouvre
désormais Films avant la lecture et vérifie le retour à la grille dans
les trois configurations de langue du scénario.
