---
title: "Deploy Laravel on an Ubuntu VPS"
slug: "deploy-laravel-on-ubuntu-vps"
description: "Deploy Laravel to a VPS step by step: dependencies, environment, permissions, migrations, caching and safe updates."
category: "PHP & Laravel"
tags:
  - laravel
  - php
  - deployment
  - vps
  - ubuntu
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Deploying Laravel takes more than copying files. It needs dependencies, an environment file, writable directories and cached configuration. This guide covers the first deployment and the commands for every later update.

## What You Will Learn

- How to prepare a Laravel project on a server
- Which directories must be writable, and by whom
- How to run migrations safely in production
- A repeatable update procedure

## Prerequisites

- PHP-FPM and Composer: [Install PHP and PHP-FPM on Ubuntu and Manage Versions](./install-php-on-ubuntu.md), [Install Composer on Ubuntu with Checksum Verification](./install-composer-on-ubuntu.md)
- A database and its user: [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
- Nginx: [How to Install Nginx on an Ubuntu VPS](../nginx/install-nginx-on-ubuntu-vps.md)
- A Git repository the server can read: [Deploy from GitHub to a VPS with Deploy Keys](../deployment-devops/deploy-from-github-to-vps.md)

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- PHP 8.3 or newer for Laravel 13. Check your own version's requirements
- Replace `/var/www/example`, `your_user` and the domain with your own

## Step-by-Step Instructions

### Step 1: Get the code

```bash
sudo mkdir -p /var/www/example
sudo chown your_user:www-data /var/www/example
git clone git@github.com:your_account/your_repo.git /var/www/example
cd /var/www/example
```

### Step 2: Install the dependencies

```bash
composer install --no-dev --optimize-autoloader
```

If the project builds its own CSS and JavaScript, also run `npm ci && npm run build`.

### Step 3: Create the environment file

```bash
cp .env.example .env
nano .env
```

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.example.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_database_user
DB_PASSWORD="your_database_password"
```

Keep the quotes around a password that contains `#` or spaces. Without them, everything after the `#` can be ignored.

### Step 4: Generate the application key, once

```bash
php artisan key:generate
```

**Warning:** run this only on the **first** deployment. The key encrypts sessions and any data your application encrypts. Replacing it on a live site logs everyone out and makes the encrypted data unreadable. When moving an existing site, copy the old `APP_KEY`.

### Step 5: Set the permissions

Laravel writes to two directories, `storage` and `bootstrap/cache`:

```bash
sudo chown -R your_user:www-data storage bootstrap/cache
sudo chmod -R ug+rwX storage bootstrap/cache
sudo find storage bootstrap/cache -type d -exec chmod g+s {} \;
sudo chown your_user:www-data .env
sudo chmod 640 .env
```

- `ug+rwX` gives the owner and group read and write access, plus entry to directories.
- `g+s` makes new files inherit the `www-data` group.
- The last two lines let the web server read `.env` and nobody else.

There is no need for 777.

### Step 6: Run the migrations

```bash
php artisan migrate --force
```

Laravel asks for confirmation in production, and `--force` skips that question. Back up first if the database already holds data: [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md).

### Step 7: Link the public storage

```bash
php artisan storage:link
```

This links `public/storage` to `storage/app/public`, so uploaded files can be viewed.

### Step 8: Cache and publish

```bash
php artisan optimize
```

`optimize` caches configuration, routes, views and events. Now create the Nginx server block from [Configure Nginx and PHP-FPM for Laravel](../nginx/nginx-laravel-php-fpm-configuration.md).

### Step 9: Deploy updates

```bash
cd /var/www/example
php artisan down
git pull --ff-only
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize
php artisan up
```

`down` shows a maintenance page, and `up` ends it. If a step fails, fix it before running `up`. If you use queue workers, restart them too, because they keep old code in memory. Use `php artisan queue:restart`, or `php artisan reload` on Laravel versions that have it.

## Configuration Options Explained

**The configuration cache:** after `php artisan optimize`, Laravel no longer reads `.env` on each request. Every change to `.env` needs `optimize` again. For the same reason, call `env()` only in files under `config/`. Elsewhere it returns `null` once the cache exists.

To clear everything while troubleshooting:

```bash
php artisan optimize:clear
```

This replaces running `config:clear`, `route:clear` and `view:clear` one by one.

## How to Verify the Deployment

```bash
php artisan about
curl -I https://api.example.com
sudo -u www-data test -w storage/logs && echo "storage is writable"
```

`about` should show the environment as `production`, debug mode `OFF`, and the caches as `CACHED`.

## Common Errors and Troubleshooting

**"The stream or file storage/logs/laravel.log could not be opened"**
The web server cannot write there, usually because a command ran with `sudo` and created the file as root. Repeat Step 5.

**"No application encryption key has been specified"**
`APP_KEY` is empty, or the cached configuration is old. Generate it on a new site, then run `php artisan optimize`.

**"SQLSTATE[HY000] [1045] Access denied"**
Check the credentials in `.env`, then run `php artisan config:clear` and test again.

**Changes to .env are ignored**
The configuration is cached. Run `php artisan optimize`.

**500 error with no details**
Read `storage/logs/laravel.log`. Do not turn on `APP_DEBUG` on a public site.

## Security Best Practices

- Keep `APP_DEBUG=false` in production, always.
- Run `artisan`, `composer` and `git` as your normal user, not with `sudo`.
- Use a database user with access to this database only.
- Confirm that `https://api.example.com/.env` does not return your file.

## Useful Related Commands

```bash
php artisan migrate:status      # which migrations have run
php artisan route:list          # every registered route
tail -f storage/logs/laravel.log
php artisan down --secret="choose-a-long-random-value"   # let yourself in during maintenance
```

## Conclusion

The first deployment sets the foundation: environment, key and permissions. After that, every update is the same short sequence, ideally kept in a script.

## Related Articles

- [Configure Nginx and PHP-FPM for Laravel](../nginx/nginx-laravel-php-fpm-configuration.md)
- [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
- [Linux File Permissions for Web Apps: chmod and chown Explained](../vps-linux/linux-file-permissions-for-web-apps.md)
