---
title: "Create MySQL Databases and Users with Safe Privileges"
slug: "create-mysql-databases-and-users"
description: "Create a MySQL database and user, grant only the access needed, choose a collation, and change or remove users."
category: "MySQL"
tags:
  - mysql
  - database
  - sql
  - security
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Every application should have its own database and its own user. Then, if one application is compromised, the others are not. This guide covers creating both, granting the right access, and changing or removing it later.

## What You Will Learn

- How to create a database with the right character set
- How to create a user and grant access to one database
- How to change a password and review privileges
- How to delete databases and users carefully

## Prerequisites

- MySQL installed: [How to Install and Secure MySQL on Ubuntu](./install-mysql-on-ubuntu.md)
- Administrator access through `sudo mysql`

## Required Software and Environment

- MySQL 8.0 or 8.4 on Ubuntu
- Replace `example_db`, `example_user` and the password with your own values

## Step-by-Step Instructions

### Step 1: Open the MySQL prompt

```bash
sudo mysql
```

Statements end with a semicolon. If you press Enter without one, MySQL waits for more.

### Step 2: Create the database

```sql
CREATE DATABASE IF NOT EXISTS example_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
```

`utf8mb4` stores every Unicode character, including Bangla text and emoji. MySQL's older `utf8` cannot store emoji.

### Step 3: Create a user

```sql
CREATE USER 'example_user'@'localhost' IDENTIFIED BY 'your_strong_password';
```

The part after `@` says where the user may connect from. `localhost` means this server only.

### Step 4: Grant access to that database

```sql
GRANT ALL PRIVILEGES ON example_db.* TO 'example_user'@'localhost';
```

`example_db.*` means every table in that one database.

**Warning:** many tutorials use `ON *.*` with `WITH GRANT OPTION`. That creates a second root account, with access to every database and the right to create more administrators. Do not do this for an application.

### Step 5: Test the new user

Leave with `exit`, then:

```bash
mysql -u example_user -p example_db
```

```sql
SHOW TABLES;
```

An empty result is correct for a new database.

## Configuration Options Explained

**Choosing a collation**, which controls sorting and comparison:

- `utf8mb4_0900_ai_ci` is the default in MySQL 8. It is accurate, but MariaDB versions may not know it.
- `utf8mb4_unicode_ci` works in both MySQL and MariaDB. Choose it if the data may move between them.
- `utf8mb4_general_ci` is older and less accurate. Use it only to match an existing database.

In all of them, `ci` means case-insensitive, so `Anna` equals `anna` in comparisons.

**More limited privileges:** an application that never changes its tables can work with less:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON example_db.* TO 'example_user'@'localhost';
```

Applications that run migrations also need `CREATE`, `ALTER`, `DROP`, `INDEX` and `REFERENCES`.

## How to Verify the Setup

```sql
SHOW DATABASES;
SHOW GRANTS FOR 'example_user'@'localhost';
SELECT user, host, plugin FROM mysql.user;
SHOW CREATE DATABASE example_db;
```

`SHOW GRANTS` should list `USAGE ON *.*`, which means no global rights, and the privileges on `example_db`.

## Common Errors and Troubleshooting

**"ERROR 1396 (HY000): Operation CREATE USER failed"**
The user already exists. Use `ALTER USER` to change it.

**"ERROR 1044 (42000): Access denied for user to database"**
The login works but has no rights on that database. Run the `GRANT` again, and check the spelling.

**"ERROR 1045 (28000): Access denied"**
Wrong password or host. `'user'@'localhost'` and `'user'@'127.0.0.1'` can be treated as different accounts.

**"ERROR 1819: Your password does not satisfy the current policy requirements"**
Password validation is active. Choose a longer password with mixed characters.

**"ERROR 1410: You are not allowed to create a user with GRANT"**
Since MySQL 8, `GRANT` no longer creates users. Run `CREATE USER` first.

## Security Best Practices

- Use one user per application, and limit it to its own database.
- Avoid `'user'@'%'`, which allows connections from anywhere.
- Do not reuse the server's SSH password for the database.
- Store the password only in the application's environment file.

## Useful Related Commands

Change a password:

```sql
ALTER USER 'example_user'@'localhost' IDENTIFIED BY 'new_strong_password';
```

`FLUSH PRIVILEGES` is not needed after `CREATE USER`, `ALTER USER` or `GRANT`. It is only for changes made directly in the system tables.

Remove access or the whole user:

```sql
REVOKE ALL PRIVILEGES ON example_db.* FROM 'example_user'@'localhost';
DROP USER 'example_user'@'localhost';
```

**Warning:** `DROP DATABASE` deletes every table immediately and cannot be undone. Make a backup first, and check the name twice:

```sql
DROP DATABASE example_db;
```

## Conclusion

One database, one user, one set of limited privileges: a simple pattern that contains the damage when something goes wrong. Next, set up backups.

## Related Articles

- [How to Install and Secure MySQL on Ubuntu](./install-mysql-on-ubuntu.md)
- [Restore a MySQL Backup and Import Large SQL Files](../backup-recovery/restore-mysql-database-import-sql.md)
- [Deploy Laravel on an Ubuntu VPS](../php-laravel/deploy-laravel-on-ubuntu-vps.md)
