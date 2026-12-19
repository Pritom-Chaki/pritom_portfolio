---
title: "Restore a MySQL Backup and Import Large SQL Files"
slug: "restore-mysql-database-import-sql"
description: "Import SQL dumps on Linux and Windows, test restores safely, and fix collation, packet size and definer errors."
category: "Backup & Recovery"
tags:
  - mysql
  - restore
  - import
  - database
  - backup
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Importing a SQL file is how you restore a backup, move a site or load production data locally. It also overwrites existing tables without asking. This guide covers the import itself, large files, Windows, and the errors that come up most often.

## What You Will Learn

- How to import a `.sql` or `.sql.gz` file
- How to test a restore without touching live data
- How to import on Windows
- How to fix collation, packet size and definer errors

## Prerequisites

- A SQL dump, for example from [Back Up MySQL Databases with mysqldump and Cron](./backup-mysql-database.md)
- MySQL administrator access, or a user with full rights on the target database

## Required Software and Environment

- MySQL 8.0 or 8.4 on Ubuntu, or a local MySQL on Windows
- Replace `example_db` and the file paths with your own

## Step-by-Step Instructions

### Step 1: Look at the file

```bash
head -n 30 ~/db_backup/example_db.sql
grep -nE "^(CREATE DATABASE|USE )" ~/db_backup/example_db.sql | head
```

The first lines show the server version it came from. If the second command finds something, the file chooses its own database, and **ignores the name you give when importing**.

### Step 2: Create an empty database

```bash
sudo mysql -e "CREATE DATABASE example_restore DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
```

Using a **new** name, such as `example_restore`, lets you inspect the result without affecting the live database.

### Step 3: Import

```bash
sudo mysql example_restore < ~/db_backup/example_db.sql
```

- `<` feeds the file into the `mysql` program.
- No output means success. A large file can take minutes without showing anything.

With a user and password instead of `sudo`:

```bash
mysql -u example_user -p example_restore < ~/db_backup/example_db.sql
```

For a compressed file:

```bash
zcat ~/db_backup/example_db.sql.gz | sudo mysql example_restore
```

**Warning:** a normal dump contains `DROP TABLE IF EXISTS` before each table. Importing into a live database replaces those tables and their data. Back up first, and check the database name.

### Step 4: Import a large file

Run long imports inside `tmux`, so that a lost connection does not stop them:

```bash
sudo apt install tmux pv -y
tmux new -s import
pv ~/db_backup/example_db.sql | sudo mysql example_restore
```

`pv` shows progress and the remaining time. Press Ctrl+B and then D to leave it running, and return with `tmux attach -t import`.

### Step 5: Import on Windows

In **Command Prompt**:

```text
mysql -u root -p example_restore < "D:\backup\example_db.sql"
```

PowerShell does not support `<`. Call Command Prompt from it:

```powershell
cmd /c 'mysql -u root -p example_restore < "D:\backup\example_db.sql"'
```

Avoid `Get-Content file | mysql`, because it can damage characters outside English, such as Bangla text. If `mysql` is not recognised, use its full path. With XAMPP, that is usually `C:\xampp\mysql\bin\mysql.exe`.

## Configuration Options Explained

If a large import stops with a packet error, raise the limit on the server:

```bash
sudo nano /etc/mysql/mysql.conf.d/zz-import.cnf
```

```ini
[mysqld]
max_allowed_packet = 256M
```

Then run `sudo systemctl restart mysql`, which briefly interrupts all connections. Pass the same limit to the client:

```bash
sudo mysql --max-allowed-packet=256M example_restore < ~/db_backup/example_db.sql
```

## How to Verify the Restore

```sql
USE example_restore;
SHOW TABLES;
SELECT COUNT(*) FROM users;
```

Replace `users` with one of your main tables, and compare the number with the original database. Also look at some recent rows, and some text in another language.

## Common Errors and Troubleshooting

**"ERROR 1049 (42000): Unknown database"**
Create it first, as in Step 2.

**"ERROR 1273 (HY000): Unknown collation: 'utf8mb4_0900_ai_ci'"**
The dump comes from MySQL 8 and the target is MariaDB or an older MySQL. Make a converted copy:

```bash
sed 's/utf8mb4_0900_ai_ci/utf8mb4_unicode_ci/g' example_db.sql > example_db_converted.sql
```

Sorting may differ slightly. This also changes the text if it appears inside your data, which is rare.

**"ERROR 2006 (HY000): MySQL server has gone away"**
Usually a row is larger than `max_allowed_packet`. Raise it as shown above.

**"ERROR 1227 (42000): Access denied; you need SUPER or SET USER privilege"**
Views or triggers in the dump belong to a user from the old server. Import with `sudo mysql`, and create that user if the application needs those objects.

**An error on line 1 that mentions "sandbox"**
The dump comes from a recent MariaDB, whose first line MySQL does not understand. Remove it: `tail -n +2 dump.sql > dump_fixed.sql`.

**"ERROR 1050: Table already exists"**
The dump has no `DROP TABLE` lines. Import into an empty database.

## Security Best Practices

- Import only files you trust. A SQL file can change or delete anything your user can.
- Remove or mask personal data before using production data for development.
- Delete the dump and the test database when you have finished.
- **Warning:** `DROP DATABASE` is immediate and permanent. Check the name twice:

```bash
sudo mysql -e "DROP DATABASE example_restore;"
```

## Useful Related Commands

```bash
sudo mysql -e "SHOW DATABASES;"
sudo mysql -e "SHOW PROCESSLIST;"       # is the import still running?
sudo mysqldump example_db users > users_only.sql   # back up one table
```

To swap in a restored copy, point the application at the new database and keep the old one until you are certain.

## Conclusion

Restore into a new database, check it, then switch. This takes a few more minutes than importing over live data, and it means a mistake costs nothing.

## Related Articles

- [Back Up MySQL Databases with mysqldump and Cron](./backup-mysql-database.md)
- [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
- [Move a Website to a New VPS with Minimal Downtime](./move-website-to-new-vps.md)
