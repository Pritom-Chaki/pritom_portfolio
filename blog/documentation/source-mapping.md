# Source Mapping

Internal reference. Do not publish this file.

Source files are in the `Command-key` folder on the Desktop. Line numbers are as of 2026-12-20. Addresses, client names, accounts and passwords in the notes are never repeated here.

## VPS & Linux

### Initial Ubuntu VPS Setup: User, Updates and Firewall

- **Article:** [vps-linux/initial-ubuntu-vps-setup.md](./vps-linux/initial-ubuntu-vps-setup.md)
- **Sources:** `Server Deploy.txt (lines 1-13)`
- **Reused:** adduser, usermod -aG sudo, ufw allow OpenSSH, ufw enable, apt update and upgrade
- **Verification:** Standard Ubuntu commands, checked from general knowledge of the tools.
- **Corrections and additions:** Added the second-terminal test and the reboot check, which are not in the notes.

### SSH Keys, Custom Ports and Hardening on Ubuntu

- **Article:** [vps-linux/ssh-login-and-hardening.md](./vps-linux/ssh-login-and-hardening.md)
- **Sources:** `Server.txt (connection commands)`, `Server Deploy.txt (lines 1-4)`
- **Reused:** ssh user@host, ssh -p with a custom port, ssh -i with a .pem key
- **Verification:** OpenSSH behaviour from general knowledge (first value wins, drop-in order).
- **Corrections and additions:** The notes only contain login commands. Key creation and hardening were added.
- **Check before publishing:** Run Step 5 on a test server once, with a second session open, before publishing.

### Linux File Permissions for Web Apps: chmod and chown Explained

- **Article:** [vps-linux/linux-file-permissions-for-web-apps.md](./vps-linux/linux-file-permissions-for-web-apps.md)
- **Sources:** `Server Deploy.txt (lines 153-158, 191-209, 240-243)`, `dolil.txt (lines 56-61)`, `Server.txt (line 193)`
- **Reused:** chown -R www-data, chmod 775, find -type d -exec chmod, checking the nginx user
- **Verification:** Laravel docs for which directories need writing.
- **Corrections and additions:** The notes use chmod 766 and 777. The article explains why to avoid both. chown nginx:nginx applies only where that user exists.

### Create, Rename, Delete and Zip Directories on a Linux Server

- **Article:** [vps-linux/manage-files-and-directories.md](./vps-linux/manage-files-and-directories.md)
- **Sources:** `Server Deploy.txt (lines 123-129, 162-170, 219-220)`
- **Reused:** mkdir -p, mv to rename a site, rmdir, rm -rf, zip -r, unzip
- **Verification:** Standard GNU tools, from general knowledge.
- **Corrections and additions:** rm -rf path/{*,.*} from the notes was replaced by find -mindepth 1 -delete.

### Transfer Files to and from a VPS with SCP and Rsync

- **Article:** [vps-linux/transfer-files-with-scp-and-rsync.md](./vps-linux/transfer-files-with-scp-and-rsync.md)
- **Sources:** `DB Backup.txt (lines 14-18, 38)`, `Server Deploy.txt (lines 221-227)`
- **Reused:** scp -C, scp -r, server-to-server scp, rsync -avz
- **Verification:** Standard tools, from general knowledge.
- **Corrections and additions:** Corrected: the rsync line in the notes lacks 'ssh' after -e, wget cannot fetch a server path, and a trailing backslash breaks a quoted Windows path.

## Nginx

### How to Install Nginx on an Ubuntu VPS

- **Article:** [nginx/install-nginx-on-ubuntu-vps.md](./nginx/install-nginx-on-ubuntu-vps.md)
- **Sources:** `Server Deploy.txt (lines 15-20)`
- **Reused:** apt install nginx, ufw app list, ufw allow 'Nginx Full', systemctl restart nginx
- **Verification:** Package versions checked at packages.ubuntu.com (1.24 on 24.04, 1.28 on 26.04).

### Nginx Server Blocks: Host Static Sites and SPAs

- **Article:** [nginx/nginx-server-blocks-static-sites-and-spas.md](./nginx/nginx-server-blocks-static-sites-and-spas.md)
- **Sources:** `Server/index.txt`, `Server/admin`, `Server Deploy.txt (lines 147-151)`
- **Reused:** Static server block, SPA server block for a dist directory, enabling with ln -s
- **Verification:** Written from general knowledge of Nginx. Not yet tested with nginx -t.
- **Corrections and additions:** The notes create a file called 'frontend' but link one called 'nearest'. The article warns about such mismatches.

### Nginx Reverse Proxy for Node.js and Next.js

- **Article:** [nginx/nginx-reverse-proxy-for-nodejs.md](./nginx/nginx-reverse-proxy-for-nodejs.md)
- **Sources:** `Server/backend_nj`, `Server/frontend`, `dolil.txt (lines 44-55)`
- **Reused:** proxy_pass blocks, upgrade headers, the /_next/static alias
- **Verification:** Written from general knowledge of Nginx. Not yet tested with nginx -t.
- **Corrections and additions:** Added X-Forwarded-* headers and a map for Connection. Uses 127.0.0.1 instead of localhost.

### Configure Nginx and PHP-FPM for Laravel

- **Article:** [nginx/nginx-laravel-php-fpm-configuration.md](./nginx/nginx-laravel-php-fpm-configuration.md)
- **Sources:** `Server/backend`, `Server Deploy.txt (line 158)`
- **Reused:** Laravel server block, fastcgi settings, the hidden file rule, per-site logs
- **Verification:** Key lines compared with the Nginx example in the Laravel 13 deployment docs. Not yet tested with nginx -t.
- **Corrections and additions:** The source file defines the same domain in two blocks with two PHP versions. Nginx would ignore one of them. The upload limits were added.

### Free SSL with Let's Encrypt and Certbot on Nginx

- **Article:** [nginx/ssl-certificate-lets-encrypt-certbot-nginx.md](./nginx/ssl-certificate-lets-encrypt-certbot-nginx.md)
- **Sources:** `Server Deploy.txt (lines 173-179)`
- **Reused:** apt install certbot python3-certbot-nginx, certbot --nginx with several -d options, certbot certificates
- **Verification:** certbot.eff.org instructions, and the Let's Encrypt announcement on shorter certificate lifetimes.
- **Corrections and additions:** The end of expiry emails is from general knowledge; the pages checked did not mention it.
- **Check before publishing:** Confirm at letsencrypt.org that expiry emails have ended.

### Redirect HTTP to HTTPS and www to Non-www in Nginx

- **Article:** [nginx/nginx-redirect-http-https-www.md](./nginx/nginx-redirect-http-https-www.md)
- **Sources:** `Server/redirect_frontend.txt`
- **Reused:** The complete redirect layout from bare domain to www, over HTTP and HTTPS
- **Verification:** Written from general knowledge of Nginx. Not yet tested with nginx -t.
- **Corrections and additions:** The HTTPS blocks in the notes have no listen 443 or certificate lines. These were added, and four blocks became three.

## Node.js

### How to Install Node.js and npm on Ubuntu

- **Article:** [nodejs/install-nodejs-on-ubuntu.md](./nodejs/install-nodejs-on-ubuntu.md)
- **Sources:** `Server Deploy.txt (lines 84-89)`
- **Reused:** The NodeSource setup_24.x script, apt install nodejs, version checks
- **Verification:** nodejs.org release index (24 and 26 are LTS). NodeSource scripts for 24 and 26 respond.
- **Corrections and additions:** The script is downloaded and read before running, instead of piped to sudo bash.
- **Check before publishing:** NodeSource docs do not list Ubuntu 26.04. Test there before recommending it.

### Manage Multiple Node.js Versions with NVM

- **Article:** [nodejs/install-nvm-nodejs-version-manager.md](./nodejs/install-nvm-nodejs-version-manager.md)
- **Sources:** `Server Deploy.txt (lines 92-112)`
- **Reused:** The NVM install script, nvm install --lts, nvm use
- **Verification:** nvm README. The v0.42.0 install address responds.
- **Corrections and additions:** The notes use v0.40.1. Updated to v0.42.0, because later releases include a security fix.

### Install pnpm: Corepack or npm, and Which to Use

- **Article:** [nodejs/install-pnpm-with-corepack-or-npm.md](./nodejs/install-pnpm-with-corepack-or-npm.md)
- **Sources:** `Server Deploy.txt (lines 37-39)`
- **Reused:** corepack enable, pnpm --version, and the per-project version behaviour
- **Verification:** pnpm installation page and the Corepack README.
- **Corrections and additions:** The notes are right for Node.js 24. The article adds the method for newer versions.

### Run Node.js Apps in Production with PM2

- **Article:** [nodejs/run-nodejs-apps-with-pm2.md](./nodejs/run-nodejs-apps-with-pm2.md)
- **Sources:** `Server Deploy.txt (lines 116-118, 181-189)`, `Server.txt (lines 174-177, 195-198)`, `dolil.txt (line 65)`
- **Reused:** pm2 start npm --name ... -- start -- --port, restart, log, status, delete, resurrect
- **Verification:** PM2 startup documentation.
- **Corrections and additions:** Explains why two variants in the notes fail: a missing second -- and PORT placed before sudo. Recommends PM2 without sudo.

### Deploy a Next.js App on an Ubuntu VPS

- **Article:** [nodejs/deploy-nextjs-on-ubuntu-vps.md](./nodejs/deploy-nextjs-on-ubuntu-vps.md)
- **Sources:** `Server Deploy.txt (lines 120-151, 184-189)`, `Server.txt (lines 101-108, 169-177)`, `battery.txt (lines 93-95)`
- **Reused:** Clone, npm install --legacy-peer-deps, build, pm2 start and restart, secret generation with crypto.randomBytes
- **Verification:** Built from the same sources as the PM2 and Nginx articles.
- **Corrections and additions:** Swap setup and the update routine without sudo were added.

### Sequelize CLI: Migrations and Seeders for Node.js

- **Article:** [nodejs/sequelize-cli-migrations-and-seeders.md](./nodejs/sequelize-cli-migrations-and-seeders.md)
- **Sources:** `battery.txt (lines 46-52)`
- **Reused:** db:migrate, db:migrate:undo:all, db:seed:all, model:generate, seed:generate, creating a migration
- **Verification:** Sequelize v6 migration docs.
- **Corrections and additions:** The configuration with environment variables was added.

## PHP & Laravel

### Install PHP and PHP-FPM on Ubuntu and Manage Versions

- **Article:** [php-laravel/install-php-on-ubuntu.md](./php-laravel/install-php-on-ubuntu.md)
- **Sources:** `Server Deploy.txt (lines 41-51)`, `Install Php My Admin.txt (lines 57-60)`
- **Reused:** The ondrej PPA, php8.5 packages, enabling FPM, update-alternatives, removing an old version
- **Verification:** Package indexes downloaded directly: the PPA has PHP 8.5 for 24.04 and no packages for 26.04, while packages.sury.org has them for both.
- **Corrections and additions:** The PPA in the notes does not work on 26.04. The tokenizer package was dropped because it is part of the common package.

### Install Composer on Ubuntu with Checksum Verification

- **Article:** [php-laravel/install-composer-on-ubuntu.md](./php-laravel/install-composer-on-ubuntu.md)
- **Sources:** `Server Deploy.txt (lines 59-63)`, `battery.txt (line 15)`
- **Reused:** The PHP download line, the installer, moving it to /usr/local/bin, --ignore-platform-reqs
- **Verification:** Composer's guide to programmatic installation.
- **Corrections and additions:** The checksum step was missing in the notes. The plural --ignore-platform-reqs is discouraged.

### Deploy Laravel on an Ubuntu VPS

- **Article:** [php-laravel/deploy-laravel-on-ubuntu-vps.md](./php-laravel/deploy-laravel-on-ubuntu-vps.md)
- **Sources:** `Server Deploy.txt (lines 191-196, 234-243)`, `battery.txt (lines 15-20)`, `Server.txt (environment variable names only)`
- **Reused:** storage and bootstrap/cache permissions, artisan clear commands, key:generate, storage:link, migrate
- **Verification:** Laravel 13 deployment docs.
- **Corrections and additions:** artisan runs without sudo. The four clear commands became optimize:clear.

### Laravel Artisan Commands for Migrations and Seeders

- **Article:** [php-laravel/laravel-artisan-migrations-seeders-commands.md](./php-laravel/laravel-artisan-migrations-seeders-commands.md)
- **Sources:** `battery.txt (lines 15-44)`
- **Reused:** migrate --seed, serve --host, migrate:refresh --path, db:seed --class, the make commands, Passport
- **Verification:** General knowledge of Laravel. Version-specific parts were not tested.
- **Check before publishing:** Test install:api --passport and prohibitDestructiveCommands on your Laravel version.

### Run Laravel on Shared Hosting Without Exposing .env

- **Article:** [php-laravel/laravel-shared-hosting-htaccess-public.md](./php-laravel/laravel-shared-hosting-htaccess-public.md)
- **Sources:** `Server/htaccess`, `Server.txt (SSH with a custom port)`
- **Reused:** The rewrite rule that sends requests to public/
- **Verification:** Apache behaviour from general knowledge. Not tested on a live host.
- **Corrections and additions:** The IfModule wrapper was removed on purpose: without mod_rewrite it would expose the project root.
- **Check before publishing:** Test both methods on a real shared host.

## MySQL

### How to Install and Secure MySQL on Ubuntu

- **Article:** [mysql/install-mysql-on-ubuntu.md](./mysql/install-mysql-on-ubuntu.md)
- **Sources:** `Server Deploy.txt (lines 22-28, 65-66)`, `DB Backup.txt (lines 28-30)`
- **Reused:** apt install mysql-server, ALTER USER with caching_sha2_password, checking plugins
- **Verification:** MySQL 8.4 docs on mysql_native_password, and package versions at packages.ubuntu.com.
- **Corrections and additions:** mysql_native_password in DB Backup.txt is outdated: off by default in 8.4 and removed in 9.0.

### Create MySQL Databases and Users with Safe Privileges

- **Article:** [mysql/create-mysql-databases-and-users.md](./mysql/create-mysql-databases-and-users.md)
- **Sources:** `Server Deploy.txt (lines 27-28, 68-80)`, `dolil.txt (lines 39-41, 62-63)`, `DB Backup.txt (line 12)`
- **Reused:** CREATE DATABASE with utf8mb4_0900_ai_ci, CREATE USER, GRANT, SHOW TABLES, DROP DATABASE
- **Verification:** MySQL docs for authentication. The rest is from general knowledge.
- **Corrections and additions:** The notes grant all privileges on *.* WITH GRANT OPTION. The article limits access to one database.

## PostgreSQL

### Install PostgreSQL and pgvector on Ubuntu

- **Article:** [postgresql/install-postgresql-and-pgvector-on-ubuntu.md](./postgresql/install-postgresql-and-pgvector-on-ubuntu.md)
- **Sources:** `Server Deploy.txt (lines 31-35)`
- **Reused:** The PGDG setup script, postgresql-16, postgresql-16-pgvector, enabling the service
- **Verification:** postgresql.org Ubuntu page and the pgvector README.
- **Corrections and additions:** Corrected the service name, which must be lowercase. Creating roles and using pgvector were added.

## phpMyAdmin

### Install and Secure phpMyAdmin with Nginx

- **Article:** [phpmyadmin/install-phpmyadmin-with-nginx.md](./phpmyadmin/install-phpmyadmin-with-nginx.md)
- **Sources:** `Install Php My Admin.txt (lines 1-25, 54-60)`, `Server Deploy.txt (lines 55-57)`, `Server/backend (lines 12-27)`
- **Reused:** apt install phpmyadmin, the symbolic link, the nested location block
- **Verification:** Package versions at packages.ubuntu.com, and phpMyAdmin's security advice. Not yet tested with nginx -t.
- **Corrections and additions:** Basic authentication, denied directories and the tunnel option were added.

### Install phpMyAdmin Manually from the Official Release

- **Article:** [phpmyadmin/install-phpmyadmin-manually.md](./phpmyadmin/install-phpmyadmin-manually.md)
- **Sources:** `Install Php My Admin.txt (lines 28-50)`
- **Reused:** Removing the package, download and unpack, config.sample.inc.php, blowfish_secret
- **Verification:** phpMyAdmin's version list (5.2.3 supports PHP 7.2 and newer) and setup docs. The checksum address responds.
- **Corrections and additions:** 5.1.3 was replaced by 5.2.3. The code belongs to root instead of www-data.

## Deployment & DevOps

### Deploy from GitHub to a VPS with Deploy Keys

- **Article:** [deployment-devops/deploy-from-github-to-vps.md](./deployment-devops/deploy-from-github-to-vps.md)
- **Sources:** `Server Deploy.txt (lines 132-145)`, `Server.txt (lines 101-108, 169-177, 184-191)`
- **Reused:** apt install git, clone, safe.directory, fetch, branch -r, switch, stash, pull, build, restart
- **Verification:** GitHub docs on deploy keys.
- **Corrections and additions:** Tokens were replaced by deploy keys. git runs without sudo.

### Move a Git Repository with All Branches and Tags

- **Article:** [deployment-devops/mirror-git-repository.md](./deployment-devops/mirror-git-repository.md)
- **Sources:** `Server.txt (lines 208-212)`
- **Reused:** git clone --mirror, changing the remote, push -u origin main, push --mirror
- **Verification:** GitHub docs on duplicating a repository. Commands not run.
- **Corrections and additions:** The notes mix a mirror move with a one-branch move. The article separates them.

## Backup & Recovery

### Back Up MySQL Databases with mysqldump and Cron

- **Article:** [backup-recovery/backup-mysql-database.md](./backup-recovery/backup-mysql-database.md)
- **Sources:** `DB Backup.txt (lines 1-11, 24)`
- **Reused:** mysqldump to a dated file, a backup directory, downloading the dump
- **Verification:** General knowledge of mysqldump. The script passes a syntax check.
- **Corrections and additions:** Corrected: a password given as a separate word after -p is read as the database name, mysql was used where mysqldump was meant, and dumps were set to 777. The cron script was added.
- **Check before publishing:** Run the backup script once on a test server.

### Restore a MySQL Backup and Import Large SQL Files

- **Article:** [backup-recovery/restore-mysql-database-import-sql.md](./backup-recovery/restore-mysql-database-import-sql.md)
- **Sources:** `Server Deploy.txt (lines 68-80)`, `dolil.txt (lines 62-64)`, `battery.txt (line 60)`
- **Reused:** CREATE DATABASE, mysql with a redirected file, the Windows path form, DROP DATABASE
- **Verification:** General knowledge of the MySQL client.
- **Corrections and additions:** Importing into a new database first, large files and the error list were added.

### Back Up and Restore MongoDB with mongodump

- **Article:** [backup-recovery/mongodb-backup-and-restore.md](./backup-recovery/mongodb-backup-and-restore.md)
- **Sources:** `MongoDb.txt`, `DB Backup.txt (lines 33-39)`
- **Reused:** mongodump --uri --out, mongorestore to a clone, the local URI with authSource
- **Verification:** MongoDB Database Tools docs.
- **Corrections and additions:** Uses --nsFrom and --nsTo, since restoring a directory with --db is deprecated. One connection string in the notes has an unencoded @ in its password, which the article explains.

### Move a Website to a New VPS with Minimal Downtime

- **Article:** [backup-recovery/move-website-to-new-vps.md](./backup-recovery/move-website-to-new-vps.md)
- **Sources:** `Server Deploy.txt (lines 219-227)`, `DB Backup.txt (lines 8, 14)`
- **Reused:** Zipping uploads and copying them between servers, database export and transfer
- **Verification:** Builds on the other articles.
- **Corrections and additions:** The notes cover only copying files and dumps. The plan, hosts file test and DNS steps were added.
- **Check before publishing:** Follow it once during a real move and adjust the order if needed.

## Troubleshooting

### Fix PM2 and Next.js Permission Denied (EACCES) Errors

- **Article:** [troubleshooting/fix-pm2-permission-denied-errors.md](./troubleshooting/fix-pm2-permission-denied-errors.md)
- **Sources:** `Server Deploy.txt (lines 206-217)`
- **Reused:** chown to the deploy user, ls -l on the next binary, chmod +x
- **Verification:** General knowledge of Node.js and PM2.

## Flutter & Android

### Sign a Flutter Android App for the Play Store

- **Article:** [flutter-android/sign-flutter-android-app-for-play-store.md](./flutter-android/sign-flutter-android-app-for-play-store.md)
- **Sources:** `App On Playstore.txt (lines 1-2, 13-22, 43-99)`
- **Reused:** keytool key creation, key.properties, both Gradle versions, flutter build appbundle
- **Verification:** Flutter's Android deployment page, and the template in the local Flutter SDK. keytool commands not run.
- **Check before publishing:** Build one release with the Kotlin file to confirm it on your Flutter version.

### Lost Your Android Keystore? Reset the Play Upload Key

- **Article:** [flutter-android/reset-lost-google-play-upload-key.md](./flutter-android/reset-lost-google-play-upload-key.md)
- **Sources:** `App On Playstore.txt (lines 25-33)`
- **Reused:** keytool -genkeypair, keytool -export -rfc
- **Verification:** Google Play Console help on Play App Signing. keytool commands not run.
- **Corrections and additions:** The menu names in the Play Console change often.
- **Check before publishing:** Check the current menu path in the Play Console.

### Get SHA-1 and SHA-256 Fingerprints for Android Apps

- **Article:** [flutter-android/get-sha1-sha256-fingerprint-android.md](./flutter-android/get-sha1-sha256-fingerprint-android.md)
- **Sources:** `google sign.txt`, `App On Playstore.txt (lines 22-23, 35-41)`
- **Reused:** gradlew signingReport, keytool -list for the debug keystore
- **Verification:** From general knowledge. Commands not run.
- **Corrections and additions:** The fingerprints in the notes were left out.

### Rename a Flutter App and Change Its Package Name

- **Article:** [flutter-android/rename-flutter-app-and-package-name.md](./flutter-android/rename-flutter-app-and-package-name.md)
- **Sources:** `App On Playstore.txt (lines 3-10)`
- **Reused:** Both tools, setAppName and setBundleId
- **Verification:** pub.dev pages for rename 3.1.0 and package_rename 1.10.1.
- **Corrections and additions:** 'flutter pub run' was updated to the current form.

### Create and Publish a Flutter Package on pub.dev

- **Article:** [flutter-android/create-and-publish-flutter-package.md](./flutter-android/create-and-publish-flutter-package.md)
- **Sources:** `Package Making.txt`
- **Reused:** flutter create --template=package, the file checklist, pub publish, intl_utils:generate
- **Verification:** dart.dev publishing page.
- **Corrections and additions:** The dry run, versioning and pubspec details were added. A natural companion to the package posts already on the site.

### Debug Android Apps over Wi-Fi with ADB

- **Article:** [flutter-android/adb-wireless-debugging-android.md](./flutter-android/adb-wireless-debugging-android.md)
- **Sources:** `battery.txt (lines 63-69)`
- **Reused:** adb kill-server, adb tcpip 5555, adb connect
- **Verification:** Android developer docs for adb.
- **Corrections and additions:** The pairing method for Android 11 and newer was added.

## Windows

### Check Laptop Battery Health with powercfg on Windows

- **Article:** [windows/windows-battery-report-powercfg.md](./windows/windows-battery-report-powercfg.md)
- **Sources:** `battery.txt (lines 5-11)`
- **Reused:** powercfg /batteryreport and opening the HTML file
- **Verification:** From general knowledge. Commands not run.
- **Corrections and additions:** The Windows activation commands next to it in the notes were left out on purpose.

## Source material not turned into articles

- `Account.txt`: only account credentials.
- `Taxi.txt`: two lines of unrelated product notes.
- `.gitattributes`: repository setting.
- `battery.txt` lines 1-3: Windows activation through an unofficial server. Left out on purpose.
- `battery.txt` lines 71-91: local Windows paths, a scheduler command and `taskkill /F /IM dart.exe`. Too little context for an article.
- `battery.txt` line 56: `npm run dev-win`, a script from one specific project.
- `App On Playstore.txt` line 11: `--web-renderer=html`. Flutter 3.29 removed the HTML renderer, so use `flutter build web --release`.
- `App On Playstore.txt` lines 101-102 and `MongoDb.txt` line 1: credentials.
- `DB Backup.txt` line 26: a one-time data fix for one project.
