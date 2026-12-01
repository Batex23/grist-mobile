# Grist Mobile

Petite appli installable sur l'écran d'accueil du téléphone pour ouvrir en un geste tes documents et pages Grist (grist.numerique.gouv.fr), avec un kit pour rendre tes widgets lisibles sur mobile.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | L'appli (lanceur, recherche, favoris, raccourcis, réglages) |
| `manifest.json`, `sw.js`, `icon*.png`, `icon.svg` | Ce qui la rend installable comme une vraie appli |
| `grist-mobile-export.user.js` | Script Tampermonkey : bouton 📱 dans Grist qui génère le QR code d'import |
| `kit-widget-mobile.html` | Bloc à coller dans tes widgets Grist pour l'affichage mobile |

## 1. Mettre l'appli en ligne (GitHub Pages, gratuit)

1. Sur GitHub (compte Batex23) : **New repository** → nom `grist-mobile` → Public → Create.
2. **Add file → Upload files** → glisse tous les fichiers du dossier (sauf ce README si tu veux) → Commit.
3. **Settings → Pages** → Source : *Deploy from a branch* → Branch : `main` / `(root)` → Save.
4. Une minute plus tard, l'appli est à : `https://batex23.github.io/grist-mobile/`

> Le dépôt public ne contient aucune donnée : ta clé API et tes raccourcis restent dans le téléphone.

## 2. L'installer sur le téléphone

- **Android (Chrome)** : ouvre l'adresse → menu ⋮ → *Installer l'application* (ou *Ajouter à l'écran d'accueil*).
- **iPhone (Safari)** : ouvre l'adresse → bouton Partager → *Sur l'écran d'accueil*.

## 3. Importer ses documents (QR code, sans clé API)

grist.numerique.gouv.fr interdit volontairement aux autres sites d'utiliser une clé API ou une session. On passe donc par un script Tampermonkey qui tourne **dans** Grist, où tu es déjà connecté.

1. **Une seule fois, sur l'ordinateur** : avec Tampermonkey installé, ouvre
   `https://batex23.github.io/grist-mobile/grist-mobile-export.user.js` → *Installer*.
2. Ouvre grist.numerique.gouv.fr → clique sur le bouton vert **📱** en bas à droite.
3. Coche les documents voulus (tous par défaut) → un QR code s'affiche.
4. Scanne-le avec l'appareil photo du téléphone : l'appli s'ouvre et se remplit.
5. Recommence quand tu crées de nouveaux documents ou pages (bouton ⟳ dans l'appli pour revoir la marche à suivre).

Ensuite : touche un document pour voir ses pages ; ★ pour épingler un document ou une page dans « Accès rapide » ; bouton **+** pour un raccourci manuel (appui long sur une tuile pour le modifier).

**iPhone** : l'appli installée sur l'écran d'accueil a sa propre mémoire, séparée de Safari. Le plus simple : scanne le QR code **avant** d'ajouter l'appli à l'écran d'accueil. Si l'appli est déjà installée, utilise « Copier le code » sur l'écran d'import, puis dans l'appli ⚙ → *Importer* → colle.

Le QR code ne transite par aucun serveur : la liste (noms et identifiants des documents et pages, aucune donnée de tes tables) est contenue dans le lien lui-même. Les droits restent ceux de Grist : un collègue qui scanne ton QR code ne pourra ouvrir que les documents auxquels il a déjà accès.

## 4. Rendre tes widgets lisibles sur mobile

Pour chaque widget personnalisé (GPREV Connect, Suivi des dossiers, Commissions de sécurité…) :

1. Ouvre le fichier HTML du widget (dépôt GitHub ou éditeur du widget).
2. Colle **tout le contenu** de `kit-widget-mobile.html` juste avant `</head>`.
3. Enregistre / republie.

Effet uniquement sur petit écran : tableaux transformés en fiches, boutons plus grands, barres de filtres qui défilent, fenêtres en plein écran. Tu peux ajouter tes propres règles avec le préfixe `.is-mobile`, par ex. :

```css
.is-mobile .colonne-secondaire { display:none; }
```

Pour un rendu vraiment sur mesure, envoie-moi le code d'un widget et je l'adapte.

## Bon à savoir

- Dans Grist, sur mobile, une page avec plusieurs widgets n'en montre qu'un à la fois : la barre du bas permet de passer de l'un à l'autre. Créer une page dédiée « mobile » avec un seul widget est souvent le plus confortable.
- Bouton *Tout effacer* dans les réglages pour remettre l'appli à zéro sur un téléphone.
- Ouverture des liens : « Dans l'appli » garde l'aspect plein écran ; si Grist te redemande de te connecter à chaque fois, passe sur « Dans le navigateur ».
