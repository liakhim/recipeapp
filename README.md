# RecipeApp

Laravel 10 project prepared for local development and fast deployment to Beget.

## Local Start

Requirements: PHP 8.1+, Composer, Node.js/npm.

```bash
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
npm install
npm run build
php artisan serve
```

The app will be available at `http://127.0.0.1:8000`.

This repository uses SQLite by default for local work, so MySQL is not required locally.
If PHP reports `could not find driver`, install/enable the SQLite extension: `pdo_sqlite`.

## Beget Deployment

Recommended Beget setup: upload the project outside `public_html` and set the domain document root to the Laravel `public` directory, for example:

```text
/home/u/user/recipeapp/public
```

Create production env on Beget:

```bash
cp .env.beget.example .env
php artisan key:generate
```

Then fill in `.env`: `APP_URL`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, mail settings if needed.

Fast deploy from local machine over SSH:

```bash
BEGET_HOST=user.beget.tech \
BEGET_USER=user \
BEGET_PATH=/home/u/user/recipeapp \
bash scripts/deploy-beget.sh
```

The deploy script builds frontend assets, syncs files with `rsync`, installs production Composer dependencies on Beget, runs migrations, links storage, and warms Laravel cache.

## Useful Commands

```bash
php artisan serve
php artisan migrate
php artisan optimize:clear
npm run dev
npm run build
```
