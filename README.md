# Le Noble Coran - Lecteur en ligne 📖

Un site web moderne et responsive pour la lecture du Noble Coran en français avec une interface intuitive de feuilletage.

## ✨ Fonctionnalités

- **Lecture fluide** : Navigation page par page avec contrôles intuitifs
- **Interface responsive** : Compatible mobile, tablette et desktop
- **Zoom adaptatif** : Ajustement de la taille pour une lecture confortable
- **Navigation au clavier** : Raccourcis clavier pour une navigation rapide
- **Mode plein écran** : Expérience de lecture immersive
- **PWA** : Installation possible comme application
- **Cache intelligent** : Lecture hors ligne après le premier chargement
- **SEO optimisé** : Optimisé pour les moteurs de recherche

## 🚀 Installation

### Utilisation locale (recommandée)

1. **Télécharger** tous les fichiers dans un dossier
2. **Vérifier** que le fichier `quranFR.pdf` est présent
3. **Double-cliquer** sur `index.html` pour ouvrir le site
4. **Profiter** de la lecture du Coran !

### Utilisation avec serveur web (optionnelle)

Si vous préférez utiliser un serveur web :

```bash
# Avec Python 3
python3 server.py

# Ou serveur simple
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000 dans votre navigateur

### Déploiement en production

1. **Uploader** tous les fichiers sur votre serveur web
2. **Configurer** le serveur web pour servir les fichiers statiques
3. **Modifier** les URLs dans `sitemap.xml` et `robots.txt`
4. **Ajouter** les icônes PWA dans le dossier `images/`

## 📁 Structure du projet

```
QuranFR/
├── index.html          # Page principale (tout-en-un)
├── quranFR.pdf         # Fichier PDF du Coran
├── server.py           # Serveur Python (optionnel)
├── manifest.json       # Manifest PWA
├── sitemap.xml         # Plan du site
├── robots.txt          # Instructions pour les robots
├── sw.js               # Service Worker
├── styles/             # Styles CSS (legacy)
├── js/                 # Scripts JavaScript (legacy)
└── README.md           # Documentation
```

## 🎮 Utilisation

### Navigation
- **Flèches gauche/droite** : Page précédente/suivante
- **Flèches haut/bas** : Page précédente/suivante
- **+/-** : Zoom avant/arrière
- **F ou F11** : Mode plein écran

### Interface
- **Boutons de navigation** : Contrôles visuels
- **Champ de page** : Aller directement à une page
- **Contrôles de zoom** : Ajuster la taille d'affichage
- **Mode plein écran** : Lecture immersive

## 🔧 Personnalisation

### Couleurs
Modifiez les variables CSS dans `styles/main.css` :

```css
:root {
    --primary-color: #2c5530;    /* Vert principal */
    --secondary-color: #d4af37;  /* Or */
    --accent-color: #8b4513;     /* Marron */
}
```

### Contenu
- Modifiez les textes dans `index.html`
- Ajustez les métadonnées SEO
- Personnalisez les messages d'interface

## 📱 PWA (Progressive Web App)

Le site peut être installé comme une application :

1. **Chrome/Edge** : Cliquer sur l'icône d'installation dans la barre d'adresse
2. **Firefox** : Menu → "Installer cette application"
3. **Safari** : Partager → "Ajouter à l'écran d'accueil"

## 🔍 SEO et Performance

### Optimisations incluses
- Métadonnées complètes (Open Graph, Twitter Cards)
- Structure HTML sémantique
- Schema.org markup
- Sitemap XML
- Service Worker pour le cache
- Images optimisées (à ajouter)

### Mots-clés ciblés
- "coran"
- "quran français"
- "lecture coran en ligne"
- "coran pdf"
- "noble coran"
- "traduction française coran"

## 🛠️ Développement

### Technologies utilisées
- **HTML5** : Structure sémantique
- **CSS3** : Design responsive avec Grid et Flexbox
- **JavaScript ES6+** : Logique applicative
- **PDF.js** : Rendu des pages PDF
- **Service Worker** : Cache et fonctionnalités hors ligne

### Améliorations possibles
- [ ] Fonction de recherche dans le texte
- [ ] Marque-pages personnalisés
- [ ] Mode sombre/clair
- [ ] Audio (récitation)
- [ ] Traductions multiples
- [ ] Notes personnelles

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer des améliorations
- Soumettre des pull requests

## 📞 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Contacter l'équipe de développement

---

**Que la paix et les bénédictions d'Allah soient sur vous** 🤲
