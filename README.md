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
- Docker + Docker Compose (pour la base de données)
- Rust + Tauri CLI (pour le desktop uniquement)

## Démarrage rapide

```bash
git clone <repo-url>
cd Aurum

# 1. Installer les dépendances + copier .env
npm run setup
# yarn install && cp .env.example .env

# 2. Éditer .env avec vos valeurs (JWT_SECRET au minimum)

# 3. Démarrer la DB + backend + frontend en une commande
npm run start
yarn start
```

## Base de données (Docker)

```bash
# Démarrer MySQL + Redis
npm run db:up
yarn db:up

# Arrêter (conserve les données)
npm run db:stop
yarn db:stop

# Arrêter et supprimer les containers
npm run db:down
yarn db:down

# Reset complet (supprime les volumes)
npm run db:reset
yarn db:reset

# Voir les logs MySQL
npm run db:logs
yarn db:logs
```

## Développement

```bash
# Tout démarrer (DB + backend + frontend)
npm run start
yarn start

# Tout démarrer avec le desktop
npm run start:all
yarn start:all

# Sans Docker — backend + frontend uniquement
npm run dev
yarn dev

# Séparément
npm run dev:backend    # http://localhost:4000
npm run dev:frontend   # http://localhost:3000
npm run dev:desktop    # Tauri (démarre le frontend auto)

yarn dev:backend
yarn dev:frontend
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
# Supprimer node_modules et dossiers de build
npm run clean
yarn clean

# Supprimer aussi les volumes Docker
npm run clean:docker
yarn clean:docker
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

### Phase 1 — MVP ✅
- [x] Authentification (register / login / logout)
- [x] Gestion des comptes bancaires
- [x] Transactions (liste, filtres, pagination)
- [x] Dashboard (patrimoine, évolution, allocation, transactions récentes)
- [x] Dépenses (résumé, graphiques par catégorie)

### Phase 2 — v0.4.0 ✅
- [x] Investissements — portefeuille d'actifs (actions, ETF, crypto, immobilier...) avec graphique de répartition et CRUD
- [x] Abonnements — suivi des dépenses récurrentes avec coût mensuel/annuel calculé automatiquement
- [x] Notifications — cloche in-app avec badge, panneau déroulant, marquer lu/supprimer

### Phase 3
- [ ] IA & recommandations
- [ ] Mobile
