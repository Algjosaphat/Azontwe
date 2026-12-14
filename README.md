# Temple Jeunes

Plateforme des jeunes du temple de Béthanie : profils publics avec compétences et expériences, validés par un administrateur.

## Lancer en local (Node 18 ou plus)

    npm install
    npm run dev

Site : http://localhost:5173 . API : http://localhost:3001

Compte administrateur par défaut : admin@temple.local / admin1234 (change-le dans apps/api/.env).

## Base de données

Sans configuration, l'API utilise SQLite (fichier apps/api/data/dev.sqlite), donc rien à installer.
Pour PostgreSQL : `docker compose up -d`, puis copier apps/api/.env.example en apps/api/.env et décommenter DATABASE_URL.
Sequelize crée les tables automatiquement au démarrage.

## Structure

- apps/web : Vue.js, Vite, Tailwind CSS
- apps/api : Node.js, Express, Sequelize
- packages/shared : code partagé
