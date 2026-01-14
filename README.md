# 🎮 GameCollect Mobile - NativeScript Vue 3

Application mobile de gestion de collection de jeux vidéo.

## 📱 Technologies

- **NativeScript 8+** - Framework mobile natif
- **Vue.js 3** - Framework JavaScript réactif
- **TypeScript** - Typage statique
- **Webpack** - Bundler

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Lancer sur Android
ns run android

# Lancer sur iOS (Mac uniquement)
ns run ios
```

## ✨ Fonctionnalités

### 🔐 Authentification
- Connexion / Inscription
- Gestion de session
- Rôles utilisateur (User / Admin)

### 🎮 Gestion des Jeux
- Catalogue complet
- Recherche via API RAWG
- Ajout manuel
- Détails des jeux

### 📚 Collection Personnelle
- Ma collection
- Statut (Backlog, En cours, Terminé, Abandonné)
- Format (Physique / Numérique)
- Notes personnelles

### ⭐ Avis et Notes
- Système de notation (1-5 étoiles)
- Commentaires
- Notes moyennes

### 👥 Système Social
- Recherche d'utilisateurs
- Demandes d'ami
- Liste d'amis
- Profils publics
- Comparaison de collections
- Commentaires sur profils

### 🏆 Gamification
- Trophées débloquables
- Défis à compléter
- Statistiques détaillées

### 👑 Panneau Admin
- Dashboard complet
- Gestion des jeux manuels
- Modération des avis
- Gestion des utilisateurs

## 📂 Structure

```
gc-front-clean/
├── App_Resources/       # Ressources natives (Android/iOS)
├── src/
│   ├── pages/          # Pages de l'application
│   ├── components/     # Composants réutilisables
│   ├── services/       # Services (API, achievements)
│   ├── store/          # Gestion d'état
│   ├── App.vue         # Composant racine
│   └── app.ts          # Point d'entrée
├── nativescript.config.ts
├── package.json
└── webpack.config.js
```

## 🔗 Backend

L'application se connecte au backend .NET sur `http://10.0.2.2:8080/api` (émulateur Android)

## 📝 Compte de Test

```
Email: demo@gamecollect.com
Mot de passe: password123
```

## 🎨 Design

- Dark mode natif
- Gradients modernes
- Animations fluides
- Interface intuitive

## 📦 Build Production

```bash
# Android
ns build android --release

# iOS
ns build ios --release
```

## 🐛 Debug

```bash
# Logs Android
adb logcat

# Logs iOS
ns debug ios
```

## 👨‍💻 Développement

```bash
# Hot reload
ns run android --no-hmr

# Clean build
ns clean
ns run android
```

## 📄 Licence

Projet étudiant - GameCollect 2026
