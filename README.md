# Aurum

Plateforme de gestion de patrimoine — Web, macOS (desktop) et mobile.

## Fonctionnalités

- Dashboard global — vue consolidée du patrimoine total avec répartition par catégorie
- Agrégation bancaire — connexion multi-banques via Open Banking / PSD2
- Suivi des dépenses — catégorisation automatique, budgets, alertes
- Gestion des investissements — actions, ETF, crypto, immobilier
- Gestion des abonnements — détection automatique, alertes d'augmentation
- Analyse & insights — recommandations IA, détection d'anomalies
- Multi-plateforme — web (Nuxt), macOS (Tauri), mobile (à venir)

## Stack

| Couche     | Technologie                                            |
|------------|--------------------------------------------------------|
| Frontend   | Nuxt 4, Vuetify 3, Pinia, vue-i18n, ofetch, VueUse    |
| Desktop    | Tauri 2                                                |
| Backend    | Express, TypeORM, MySQL, jose (JWT), Swagger           |
| Shared     | TypeScript — interfaces, enums, types                  |
| Monorepo   | npm workspaces                                         |

## Structure

```
packages/
  backend/    — API REST Express (port 4000)
  frontend/   — Application Nuxt 4 (port 3000)
  desktop/    — Shell Tauri 2 (macOS)
  shared/     — Types et interfaces partagés
```

## Prérequis

- Node.js >= 20
- npm >= 10 ou yarn >= 1.22
- MySQL >= 8
- Rust + Tauri CLI (pour le desktop uniquement)

## Installation

```bash
git clone <repo-url>
cd Aurum

# npm
npm install

# yarn
yarn install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos valeurs (DB_*, JWT_SECRET...)
```

## Développement

```bash
# Backend + Frontend en parallèle
npm run dev
yarn dev

# Séparément — Backend (http://localhost:4000)
npm run dev:backend
yarn dev:backend

# Séparément — Frontend (http://localhost:3000)
npm run dev:frontend
yarn dev:frontend

# Desktop (démarre le frontend automatiquement)
npm run dev:desktop
yarn dev:desktop
```

## Build

```bash
npm run build:backend
npm run build:frontend
npm run build:desktop   # produit un .dmg sur macOS

yarn build:backend
yarn build:frontend
yarn build:desktop
```

## Nettoyage

```bash
npm run clean
yarn clean
```

## Base de données

```sql
CREATE DATABASE aurum_db;
CREATE USER 'aurum'@'localhost' IDENTIFIED BY 'aurum';
GRANT ALL PRIVILEGES ON aurum_db.* TO 'aurum'@'localhost';
```

Le schéma est synchronisé automatiquement en développement (`synchronize: true`).

## API

- Swagger UI : http://localhost:4000/swagger
- Health check : http://localhost:4000/health
- Préfixe : `/api/v1`

## Icônes Tauri

Les icônes **doivent être des PNG RGBA** (avec canal alpha) :

```bash
cd packages/desktop

# npm
npx tauri icon <source-1024x1024-rgba.png>

# yarn
yarn tauri icon <source-1024x1024-rgba.png>
```

Fichiers requis : `icons/32x32.png`, `icons/128x128.png`, `icons/128x128@2x.png`, `icons/icon.icns`

## Roadmap

### Phase 1 — MVP (en cours)
- [x] Authentification (register / login / logout)
- [x] Gestion des comptes bancaires
- [x] Transactions
- [ ] Dashboard avec graphiques

### Phase 2
- [ ] Investissements
- [ ] Abonnements
- [ ] Notifications

### Phase 3
- [ ] IA & recommandations
- [ ] Mobile
