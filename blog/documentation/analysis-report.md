# Analysis Report

Internal reference. Do not publish this file. Date: 2026-12-20.

## Files analysed

The `Command-key` folder holds 20 source files: 13 in the main folder and 7 in `Server/`. The rest is Git's own data in `.git`, which was not used as a source. No source file was changed.

## Technologies found

Ubuntu, SSH, UFW, Nginx, Certbot, Node.js, NVM, pnpm, PM2, Next.js, Sequelize, PHP, PHP-FPM, Composer, Laravel, Apache `.htaccess`, MySQL, PostgreSQL with pgvector, MongoDB, phpMyAdmin, Git, GitHub, Flutter, Android signing, ADB, Windows `powercfg`.

## Security finding: live credentials in the notes

The folder is a Git repository with a GitHub remote. These files contain passwords, tokens or keys in plain text:

- `Account.txt`
- `Server.txt`
- `Server Deploy.txt`
- `DB Backup.txt`
- `MongoDb.txt`
- `dolil.txt`
- `App On Playstore.txt`

They include GitHub tokens, root and user passwords for several servers, database passwords, MongoDB connection strings, and hosting and email accounts. Some belong to clients, and several passwords are reused between servers. Deleting them from the files is not enough, because the Git history keeps them. They need to be changed.

## Categories and topics

Twelve categories, listed in the [documentation index](./documentation-index.md).

## Errors found in the notes, corrected in the articles

- `mysqldump -p PASSWORD name`: a separate word after `-p` is read as the database name.
- `mysql ... > file.sql` was used for a backup. Only `mysqldump` exports data.
- `rsync -e user@host:...` lacks `ssh` after `-e`.
- `systemctl enable PostgreSQL`: the service name is lowercase.
- `PORT=3001 sudo pm2 ...`: `sudo` drops the variable.
- `pm2 start npm ... -- start --port 3005` needs a second `--`.
- `Server Deploy.txt` creates one Nginx file but links a different name.
- `chmod 777` and `766` on application files and dumps.
- `GRANT ALL ON *.* ... WITH GRANT OPTION` for an application user.
- `.htaccess` rule inside `IfModule`, which exposes the project if the module is off.

## Outdated information, updated in the articles

- NVM 0.40.1 is now 0.42.0.
- `ppa:ondrej/php` has no packages for Ubuntu 26.04.
- `mysql_native_password` is off in MySQL 8.4 and removed in 9.0.
- phpMyAdmin 5.1.3 is replaced by 5.2.3, which also supports PHP 7.4.
- Corepack is no longer included from Node.js 25.
- Flutter's HTML web renderer was removed in 3.29.

## Requested topics without source material

Not written, because the notes have nothing on them: disk and memory monitoring, PostgreSQL backup and restore, MongoDB server installation, CI/CD, Docker, and PHP-FPM pools. Short related commands appear inside other articles.

These were folded into broader articles instead of getting their own page: Nginx logs, upload limits, environment variables, cron jobs, remote database access, website file backups.

## Unclear items in the notes

- `battery.txt` line 13 is a number without explanation.
- `battery.txt` lines 75-78 show part of a Windows scheduled task for Laravel. The complete setup would make a good article.

## Overlaps that were merged

- The Nginx proxy block appears in four files.
- The phpMyAdmin block appears in two files.
- Laravel permissions appear in three places.
- Pull, build and restart appear in two files.
- The keytool export command appears twice.
