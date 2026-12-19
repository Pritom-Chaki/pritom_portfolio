---
title: "Back Up MySQL Databases with mysqldump and Cron"
slug: "backup-mysql-database"
description: "Create consistent MySQL backups with mysqldump, check them, copy them off the server, and automate them with cron."
category: "Backup & Recovery"
tags:
  - mysql
  - mysqldump
  - backup
  - cron
  - database
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A database backup takes one command, but it is easy to end up with a file that is empty, incomplete or readable by everyone. This guide creates a proper dump with `mysqldump`, checks it, and then automates it.

## What You Will Learn

- How to export one database or all of them
- Which options give a consistent and complete backup
- How to check a dump before you rely on it
- How to schedule backups and delete old ones

## Prerequisites

- A running MySQL server: [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
- Administrator access through `sudo`, or a user with rights on the database
- Enough free space. Check with `df -h`

## Required Software and Environment

- MySQL 8.0 or 8.4 on Ubuntu. `mysqldump` comes with it
- Replace `example_db` with your database name

## Step-by-Step Instructions

### Step 1: Create a private backup directory

```bash
mkdir -p ~/db_backup
chmod 700 ~/db_backup
```

Mode 700 means only you can open it. Never place dumps under `/var/www`, where a browser might reach them.

### Step 2: Export a database

```bash
sudo mysqldump --single-transaction --routines --triggers --events example_db > ~/db_backup/example_db_$(date +%F).sql
```

- `sudo` uses the root login that Ubuntu sets up, so no password is needed. If your root account has a password, add `-u root -p`.
- `--single-transaction` takes a consistent snapshot of InnoDB tables without blocking the application.
- `--routines`, `--triggers` and `--events` include stored code that is otherwise partly left out.
- `>` writes the output to a file.
- `$(date +%F)` adds today's date, such as `2026-01-31`.

Two mistakes that are easy to make:

- **Putting the password after `-p` with a space.** In `mysqldump -p secret`, the word `secret` is read as the *database name*. Use `-p` alone, and type the password when asked.
- **Using `mysql` instead of `mysqldump`.** `mysql example_db > file.sql` exports nothing, yet still creates a file.

### Step 3: Compress it

SQL is text, so it shrinks a lot:

```bash
sudo mysqldump --single-transaction --routines --triggers --events example_db | gzip > ~/db_backup/example_db_$(date +%F).sql.gz
```

### Step 4: Copy it off the server

A backup on the same server is lost together with the server. Run this on **your own computer**:

```bash
scp your_user@your_server_ip:db_backup/example_db_2026-01-31.sql.gz ./
```

[Transfer Files to and from a VPS with SCP and Rsync](../vps-linux/transfer-files-with-scp-and-rsync.md) covers more options.

### Step 5: Automate it

Create the script with `sudo nano /usr/local/bin/backup-mysql.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

DB="example_db"
DIR="/var/backups/mysql"
KEEP_DAYS=14

umask 077
mkdir -p "$DIR"
FILE="$DIR/${DB}_$(date +%F_%H%M).sql.gz"

mysqldump --single-transaction --routines --triggers --events "$DB" | gzip > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"

find "$DIR" -name "${DB}_*.sql.gz" -mtime +"$KEEP_DAYS" -delete
```

- `set -euo pipefail` stops the script at any error, including a failed `mysqldump` inside the pipe. Old backups are therefore deleted only after a new one succeeds.
- `umask 077` makes new files readable by root only.
- Writing to `.tmp` first means that a half-finished file never looks like a good backup.

Make it executable, run it once, then schedule it:

```bash
sudo chmod 700 /usr/local/bin/backup-mysql.sh
sudo /usr/local/bin/backup-mysql.sh
sudo crontab -e
```

```text
30 2 * * * /usr/local/bin/backup-mysql.sh >> /var/log/backup-mysql.log 2>&1
```

This runs daily at 02:30 server time. The script assumes that root can log in to MySQL through `auth_socket`, the Ubuntu default.

## Configuration Options Explained

- **One database:** `mysqldump example_db`. The file holds no `CREATE DATABASE` line, so you can restore it under another name.
- **Several:** `mysqldump --databases db1 db2`. The file creates the databases itself.
- **Everything:** `mysqldump --all-databases`. This includes MySQL's own user tables, so restore it only to the same major version.
- **Structure only:** add `--no-data`.
- **One table:** `mysqldump example_db table_name`.

## How to Verify the Backup

```bash
ls -lh ~/db_backup
tail -n 1 ~/db_backup/example_db_2026-01-31.sql
zcat ~/db_backup/example_db_2026-01-31.sql.gz | tail -n 1
grep -c "CREATE TABLE" ~/db_backup/example_db_2026-01-31.sql
```

The last line of a finished dump starts with `-- Dump completed`. If it is missing, the export was interrupted. The table count should match your database.

The only full proof is a test restore: [Restore a MySQL Backup and Import Large SQL Files](./restore-mysql-database-import-sql.md).

## Common Errors and Troubleshooting

**"Access denied; you need (at least one of) the PROCESS privilege(s)"**
A normal user is exporting. Add `--no-tablespaces`.

**"Permission denied" when writing the file**
`sudo` applies to `mysqldump`, not to the `>` redirection, which runs as you. Write to a directory you own.

**"Unknown database"**
Check the name with `sudo mysql -e "SHOW DATABASES;"`.

**The file is 0 bytes**
The command failed, but the shell had already created the file. Read the error message and run it again.

**The cron job does nothing**
Read `/var/log/backup-mysql.log`, and run the script by hand with `sudo`.

## Security Best Practices

- A dump contains all your users' data. Protect it like the database itself.
- Never use `chmod 777` on a dump in order to download it. Change its owner instead.
- Do not write passwords in scripts or commands. If a password is unavoidable, use a `~/.my.cnf` file with mode 600.
- Keep at least one copy somewhere else, encrypted if possible.

## Useful Related Commands

```bash
sudo mysql -e "SELECT table_schema, ROUND(SUM(data_length+index_length)/1024/1024,1) AS mb FROM information_schema.tables GROUP BY table_schema;"
sudo crontab -l         # list scheduled jobs
df -h /var/backups      # free space
```

## Conclusion

A good backup is consistent, checked, private and stored elsewhere. Automate it, and test a restore now and then, so that you never do it for the first time in an emergency.

## Related Articles

- [Restore a MySQL Backup and Import Large SQL Files](./restore-mysql-database-import-sql.md)
- [Transfer Files to and from a VPS with SCP and Rsync](../vps-linux/transfer-files-with-scp-and-rsync.md)
- [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md)
