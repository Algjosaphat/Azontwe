# Azontwe

Plateforme des jeunes du temple de Béthanie : profils publics avec compétences et expériences, validés par un administrateur.

## Lancer en local

Prérequis : Node.js 18 ou plus.

    npm install
    npm run dev

Site : http://localhost:5173 · API : http://localhost:3001

Sans DATABASE_URL, l API utilise SQLite dans apps/api/data/dev.sqlite. Le compte administrateur local par défaut est admin@temple.local / admin1234 ; change-le dans apps/api/.env.

## Déploiement

Le projet utilise Neon PostgreSQL, Render pour l API et Surge pour le frontend. Garde les secrets et URL de connexion dans les variables des services, jamais dans Git.

### 1. Neon

Crée une base PostgreSQL. Utilise la chaîne de connexion Neon avec SSL (sslmode=require) comme valeur de DATABASE_URL dans Render. Neon démarrera avec les profils de démonstration du projet ; les données de SQLite local ne sont pas importées automatiquement.

### 2. Render (API)

Dans Render, sélectionne le dépôt GitHub et le Blueprint render.yaml à la racine. Il installe avec npm ci, démarre avec npm run start --workspace=apps/api et vérifie /health.

Renseigne les valeurs demandées :

- DATABASE_URL : chaîne Neon.
- JWT_SECRET : secret aléatoire long, au moins 32 caractères.
- ADMIN_EMAIL et ADMIN_PASSWORD : identifiants administrateur de production.
- WEB_ORIGIN : domaine Surge exact, par exemple https://mon-site.surge.sh, sans slash final.

L URL de l API sera fournie par Render. Utilise cette URL réelle à l étape suivante.

### 3. Surge (frontend)

Choisis un domaine Surge. Dans PowerShell, à la racine du dépôt, compile avec l URL Render puis publie :

    $env:VITE_API_URL = "https://ton-api.onrender.com"
    npm run build --workspace=apps/web
    npx surge apps/web/dist https://mon-site.surge.sh

Remplace les domaines d exemple par ceux réellement attribués. Le build crée dist/200.html pour que Vue Router accepte les liens directs et les actualisations. Après un changement d URL de l API, reconstruis et republie le frontend.

## Structure

- apps/web : Vue.js, Vite, Tailwind CSS
- apps/api : Node.js, Express, Sequelize
- packages/shared : code partagé
