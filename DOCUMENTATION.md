# DOCUMENTATION — Aurum

Documentation technique de la plateforme Aurum.

---

## Architecture générale

Monorepo npm workspaces avec 4 packages :

```
packages/
  backend/    — @aurum/backend
  frontend/   — @aurum/frontend
  desktop/    — @aurum/desktop
  shared/     — @aurum/shared
```

---

## Commandes

| Commande | Description |
|---|---|
| `npm run setup` | Install + copie `.env.example → .env` |
| `npm run start` | DB (Docker) + backend + frontend |
| `npm run start:all` | DB + backend + frontend + desktop |
| `npm run dev` | Backend + frontend (sans Docker) |
| `npm run dev:all` | Backend + frontend + desktop |
| `npm run dev:backend` | Backend seul — :4000 |
| `npm run dev:frontend` | Frontend seul — :3000 |
| `npm run dev:desktop` | Tauri (démarre le frontend auto) |
| `npm run db:up` | Démarrer MySQL + Redis (Docker) |
| `npm run db:stop` | Arrêter les containers (données conservées) |
| `npm run db:down` | Arrêter + supprimer les containers |
| `npm run db:reset` | Reset complet (supprime les volumes) |
| `npm run db:logs` | Logs MySQL en temps réel |
| `npm run build` | Build tous les packages |
| `npm run build:backend` | Build backend |
| `npm run build:frontend` | Build frontend |
| `npm run build:desktop` | Build Tauri (.dmg sur macOS) |
| `npm run lint` | Lint tous les packages |
| `npm run typecheck` | Vérification TypeScript tous les packages |
| `npm run test` | Tests tous les packages |
| `npm run clean` | Supprimer node_modules + dossiers de build |
| `npm run clean:docker` | Supprimer les volumes Docker |

Toutes les commandes `npm run X` ont un équivalent `yarn X`.

### Workspace ciblé (avancé)

```bash
# npm
npm run dev -w packages/backend
npm run test -w packages/frontend

# yarn
yarn workspace @aurum/backend dev
yarn workspace @aurum/frontend test
```

### Infrastructure Docker (`docker-compose.dev.yml`)

| Service | Image | Port |
|---|---|---|
| `aurum-mysql` | mysql:8 | 3306 |
| `aurum-redis` | redis:7-alpine | 6379 |

---

## packages/backend — Express API

### Stack
- **Express 4** — framework HTTP
- **TypeORM 0.3** — ORM avec pattern DataSource
- **MySQL 2** — base de données relationnelle
- **jose** — signature et vérification JWT (HS256)
- **bcryptjs** — hachage des mots de passe (cost 12)
- **helmet** — headers de sécurité HTTP
- **cors** — Cross-Origin Resource Sharing
- **cookie-parser** — lecture des cookies httpOnly
- **morgan** — logging des requêtes HTTP
- **express-rate-limit** — limitation de débit (100 req / 15 min)
- **swagger-jsdoc + swagger-ui-express** — documentation OpenAPI 3.0

### Architecture
Suit le pattern GTour : **Repository → Controller → Route → Middleware**

```
src/
  index.ts          — point d'entrée Express
  configs/
    database.config.ts  — DataSource TypeORM (MySQL)
    swagger.config.ts   — spec OpenAPI générée depuis JSDoc
  classes/
    api-response.class.ts  — wrapper standardisé pour toutes les réponses
  entities/           — classes TypeORM (@Entity)
  repositories/       — accès données (wrappent le Repository TypeORM)
  controllers/        — handlers de requêtes (classes avec méthodes arrow)
  routes/             — Express Router, JSDoc Swagger
  middlewares/
    auth.middleware.ts    — vérifie JWT (cookie auth_token ou Bearer header)
    error.middleware.ts   — handler global + 404
    log.middleware.ts     — logger optionnel (ENABLE_REQUEST_LOGGER=true)
  utils/
    auth.util.ts          — signAuthToken / verifyAuthToken (jose)
  types/
    express.type.ts       — IAuthRequest (étend Request avec user)
```

### Réponse API standardisée
Toutes les réponses passent par `ApiResponse` :
```ts
ApiResponse.success(data)
ApiResponse.created(data)
ApiResponse.error({ statusCode, message, code })
ApiResponse.notFound('Resource')
ApiResponse.unauthorized()
ApiResponse.badRequest('message')
```

Format de réponse :
```json
{
  "status": { "code": 200, "text": "OK", "success": true, "timestamp": "..." },
  "data": { ... },
  "meta": { "pagination": { ... } },
  "errors": []
}
```

### Authentification
- JWT signé avec `jose` (HS256), secret depuis `JWT_SECRET`
- Token stocké dans un cookie httpOnly `auth_token` ET renvoyé dans le body
- Le middleware accepte les deux : cookie en priorité, puis `Authorization: Bearer <token>`
- Expiration configurable via `JWT_EXPIRES_IN` (défaut : 7d)

### Endpoints MVP
| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | — | Créer un compte |
| POST | `/api/v1/auth/login` | — | Se connecter |
| POST | `/api/v1/auth/logout` | ✓ | Se déconnecter |
| GET | `/api/v1/auth/me` | ✓ | Profil connecté |
| GET | `/api/v1/accounts` | ✓ | Liste des comptes |
| POST | `/api/v1/accounts` | ✓ | Créer un compte |
| PUT | `/api/v1/accounts/:id` | ✓ | Modifier un compte |
| DELETE | `/api/v1/accounts/:id` | ✓ | Supprimer un compte |
| GET | `/api/v1/transactions` | ✓ | Liste avec filtres + pagination |
| POST | `/api/v1/transactions` | ✓ | Créer une transaction |
| PUT | `/api/v1/transactions/:id` | ✓ | Modifier une transaction |
| DELETE | `/api/v1/transactions/:id` | ✓ | Supprimer une transaction |

---

## packages/frontend — Nuxt 4

### Stack
- **Nuxt 4** — framework Vue SSR/SSG, `srcDir: 'src/'`
- **Vue 3** — Composition API, `<script setup lang="ts">` systématique
- **Vuetify 3** — composants UI Material Design
- **Pinia** — state management
- **@nuxtjs/i18n** — internationalisation (fr par défaut, en disponible)
- **ofetch** — client HTTP (wrapper fetch natif)
- **VueUse** — composables utilitaires
- **Cypress** — tests E2E
- **Vitest** — tests unitaires

### Structure
```
src/
  assets/
    scss/
      main.scss       — styles globaux, transitions de page, scrollbar
    locales/
      en.json         — source de vérité i18n
      fr.json         — miroir français
  layouts/
    default.vue       — shell principal (sidebar + app-bar + toasts)
    auth.vue          — layout centré pour login/register
  pages/              — routing automatique Nuxt
    index.vue         — redirect → /dashboard
    auth/login.vue
    auth/register.vue
    dashboard/index.vue
    banking/accounts.vue
    expenses/index.vue
  middleware/
    auth.ts           — guard, redirige vers /auth/login si non authentifié
  stores/
    auth.store.ts     — user, token, isAuthenticated
    account.store.ts  — liste des comptes, totalBalance
    ui.store.ts       — sidebar, theme, locale, toasts
  services/
    base.service.ts   — BaseService avec ofetch (inject token, gère 401)
    auth.service.ts   — login, register, logout, me
    account.service.ts — CRUD comptes
  composables/
    useAuth.ts        — login, register, logout (wrappent les services)
    useAccounts.ts    — fetchAccounts, createAccount, deleteAccount
  plugins/
    error.ts          — handler global d'erreurs Vue/Nuxt
```

### Thème Vuetify
Dark par défaut. Couleurs définies dans `nuxt.config.ts` :
| Token Vuetify | Valeur | Usage |
|---|---|---|
| `primary` | `#c9a84c` | Or — CTA, accents |
| `secondary` | `#1a2332` | Bleu marine |
| `background` | `#0f1623` | Fond principal |
| `surface` | `#1a2332` | Cartes, sidebar |
| `surface-variant` | `#212f42` | Cartes surélevées |

### i18n
- Stratégie : `no_prefix` (pas de `/fr/` dans les URLs)
- Locale par défaut : `fr`
- Clé localStorage : `aurum_locale`
- Fichiers : `src/assets/locales/` (géré par `@nuxtjs/i18n`)

### Pattern services
Les services sont des singletons instanciés une fois :
```ts
// account.service.ts
class AccountService extends BaseService { ... }
export const accountService = new AccountService()
```

Les composables utilisent les services et mettent à jour les stores :
```ts
// useAccounts.ts
export function useAccounts() {
  const store = useAccountStore()
  async function fetchAccounts() {
    const res = await accountService.getAll()
    store.setAccounts(res.data ?? [], ...)
  }
  return { accounts: computed(() => store.accounts), fetchAccounts }
}
```

---

## packages/desktop — Tauri 2

### Stack
- **Tauri 2** — shell natif Rust pour macOS (et Windows/Linux)
- **Rust** — `edition = "2021"`, `rust-version = "1.77.2"`

### Configuration clé (`tauri.conf.json`)
- `devUrl` : `http://localhost:3000` — pointe vers le serveur Nuxt en dev
- `frontendDist` : `../../frontend/.output/public` — output statique Nuxt en prod
- `beforeDevCommand` : démarre automatiquement `npm run dev -w packages/frontend`
- `beforeBuildCommand` : lance `npm run generate -w packages/frontend` (Nuxt static)

### Icônes (règle critique)
Les icônes **doivent être des PNG RGBA** (avec canal alpha). Un PNG RGB seul provoque une erreur de compilation Rust.
```bash
# Générer depuis une source 1024×1024 RGBA
cd packages/desktop

# npm
npx tauri icon <source.png>

# yarn
yarn tauri icon <source.png>
```
Fichiers requis : `icons/32x32.png`, `icons/128x128.png`, `icons/128x128@2x.png`, `icons/icon.icns`

---

## packages/shared — @aurum/shared

Types partagés entre `backend` et `frontend`. Résolu directement en TypeScript source (pas de build step requis en dev).

### Interfaces
| Fichier | Exports principaux |
|---|---|
| `common.interface.ts` | `IApiResponse`, `IApiMeta`, `IApiError`, `IApiStatus` |
| `user.interface.ts` | `IUser`, `ILoginPayload`, `IRegisterPayload`, `IAuthResponse` |
| `account.interface.ts` | `IAccount`, `ICreateAccountPayload`, `IUpdateAccountPayload` |
| `transaction.interface.ts` | `ITransaction`, `ITransactionFilter`, `IExpenseSummary` |
| `asset.interface.ts` | `IAsset`, `IPatrimoineSnapshot`, `IAssetAllocation` |

### Enums
| Enum | Valeurs |
|---|---|
| `ACCOUNT_TYPE` | checking, savings, investment, crypto, real_estate, loan, credit_card, other |
| `TRANSACTION_TYPE` | debit, credit, transfer, fee, interest, dividend |
| `ASSET_CLASS` | equities, bonds, real_estate, crypto, cash, commodities, private_equity, other |
| `SUBSCRIPTION_PLAN` | free, pro, enterprise |
| `HTTP_STATUS` | 200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500 |

### Types
- `TPaginatedResponse<T>` — réponse paginée standard

---

## Variables d'environnement

| Variable | Défaut | Description |
|---|---|---|
| `PORT` | `4000` | Port du backend |
| `NODE_ENV` | `development` | Environnement |
| `DB_HOST` | `localhost` | Hôte MySQL |
| `DB_PORT` | `3306` | Port MySQL |
| `DB_USER` | `aurum` | Utilisateur MySQL |
| `DB_PASSWORD` | `aurum` | Mot de passe MySQL |
| `DB_NAME` | `aurum_db` | Nom de la base |
| `JWT_SECRET` | — | Secret JWT (min 32 chars) |
| `JWT_EXPIRES_IN` | `7d` | Durée de validité du token |
| `FRONTEND_URL` | `http://localhost:3000` | URL frontend (CORS) |
| `ENABLE_REQUEST_LOGGER` | `false` | Logger détaillé des requêtes |
| `NUXT_PUBLIC_API_BASE` | `http://localhost:4000/api/v1` | Base URL API côté Nuxt |
