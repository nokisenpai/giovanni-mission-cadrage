# Giovanni, mission cadrage

[Jouer dans le navigateur](https://nokisenpai.github.io/giovanni-mission-cadrage/)

Filme Dahlia Dalli pendant cinq prestations. Suis-la entre les tables, évite les colonnes et varie tes angles de prise de vue.

Sur téléphone, joue en mode paysage. Le pouce gauche déplace Giovanni et le pouce droit oriente la caméra. Sur ordinateur, utilise **ZQSD** et fais glisser la souris en maintenant le bouton gauche.

Termine chaque prestation pour débloquer la suivante. Ton navigateur conserve tes records sur l’appareil. Le jeu simule une caméra et ne demande aucun accès au micro ou à la caméra du téléphone.

## Développement

Avec Node.js 24 et npm, exécute ces commandes à la racine du dépôt.

```sh
npm ci
npm test
npm run build:pages
```

Ouvre `build/giovanni.html` pour jouer hors ligne. Pour tester la version web, sers le dossier `build/pages/` avec un serveur HTTP statique.

Chaque envoi sur `main` lance les tests et la compilation. GitHub Actions publie ensuite uniquement le contenu de `build/pages/`.

Les fichiers nécessaires au jeu sont inclus. Les outils de préparation des enregistrements et des références utilisent des originaux conservés séparément.
