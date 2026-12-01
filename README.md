# Grist Mobile

Petite appli installable sur l'écran d'accueil du téléphone pour ouvrir en un geste tes documents et pages Grist (grist.numerique.gouv.fr), avec un kit pour rendre tes widgets lisibles sur mobile.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | L'appli (lanceur, recherche, favoris, raccourcis, réglages) |
| `manifest.json`, `sw.js`, `icon*.png`, `icon.svg` | Ce qui la rend installable comme une vraie appli |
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

## 3. Configurer

1. Dans Grist (sur ordinateur) : avatar → **Paramètres du profil** → **Clé API** → Créer → copier.
2. Dans l'appli : ⚙ → colle la clé → *Enregistrer et synchroniser*.
3. Tous tes documents apparaissent, classés par espace de travail. Touche un document pour voir ses pages ; ★ pour épingler un document ou une page dans « Accès rapide ».
4. Bouton **+** : raccourci manuel vers n'importe quelle adresse Grist (une page précise, un widget, un formulaire…). Appui long sur une tuile pour la modifier.
5. ⟳ relance la synchro quand tu crées de nouveaux documents ou pages.

Si la synchro affiche une erreur « CORS ou réseau » : le serveur refuse les appels API depuis une autre adresse. Dans ce cas l'appli reste utilisable avec les raccourcis manuels (bouton +) ; dis-le-moi et on passera par une autre solution (petit relais, ou appli hébergée dans Grist).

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
- La clé API donne les mêmes droits que ton compte : ne la mets pas sur un téléphone partagé. Bouton *Tout effacer* dans les réglages pour la retirer.
- Ouverture des liens : « Dans l'appli » garde l'aspect plein écran ; si Grist te redemande de te connecter à chaque fois, passe sur « Dans le navigateur ».
