---
title: "How to Install and Secure MySQL on Ubuntu"
slug: "install-mysql-on-ubuntu"
description: "Install MySQL on Ubuntu, understand root login with auth_socket, and keep the server off the public internet."
category: "MySQL"
tags:
  - mysql
  - ubuntu
  - database
  - vps
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

MySQL is one of the most common databases for Laravel, WordPress and Node.js applications. This guide installs it on Ubuntu, secures it, and explains the root login behaviour that confuses nearly everyone the first time.

## What You Will Learn

- How to install MySQL from Ubuntu's repository
- Why `sudo mysql` works without a password
- How to change the root authentication method, and why you may not need to
- How to keep the database private

## Prerequisites

- An Ubuntu server with a sudo user: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- About 1 GB of memory or more. MySQL runs with less, but may be stopped when memory runs out

## Required Software and Environment

- Ubuntu 24.04 LTS, which packages MySQL 8.0, or 26.04 LTS, which packages MySQL 8.4
- Replace every placeholder password with a strong, unique one

## Step-by-Step Instructions

### Step 1: Install MySQL

```bash
sudo apt update
sudo apt install mysql-server -y
```

The service starts immediately and on every boot.

### Step 2: Run the security script

```bash
sudo mysql_secure_installation
```

It offers to remove anonymous users, disallow remote root login and delete the test database. Answer yes to these. The password validation component is optional. If you enable it, MySQL rejects weak passwords.

### Step 3: Log in as root

```bash
sudo mysql
```

This needs no MySQL password. On Ubuntu, the MySQL `root` account uses the `auth_socket` plugin, which checks that you are the system's root user. `sudo` proves that.

Check it:

```sql
SELECT user, host, plugin FROM mysql.user;
```

Leave with `exit`.

### Step 4: Create a separate account for applications

Applications cannot use `auth_socket` root, and should not use root at all. Create a database and user for each one, as described in [Create MySQL Databases and Users with Safe Privileges](./create-mysql-databases-and-users.md).

### Step 5: Give root a password (optional)

The default is secure, so you can leave it. If you need password login for root, run this inside `sudo mysql`:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'your_strong_password';
```

From then on, `sudo mysql` alone is refused, and you log in with:

```bash
mysql -u root -p
```

`-p` asks for the password. Do not put it after `-p`, where it would be saved in your shell history.

To go back to the default:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH auth_socket;
```

## Configuration Options Explained

**Authentication plugins:**

- `auth_socket`: identity comes from the Linux user. No password.
- `caching_sha2_password`: the default for new users, and the right choice.
- `mysql_native_password`: an old method. It is deprecated in 8.0, switched off by default in 8.4, and removed in 9.0. Older guides still recommend it. Update the client library instead.

**The network setting** is in `/etc/mysql/mysql.conf.d/mysqld.cnf`:

```ini
bind-address = 127.0.0.1
```

This makes MySQL accept connections only from the same server. Keep it, unless you have a specific reason to change it.

## How to Verify the Installation

```bash
mysql --version
systemctl status mysql --no-pager
sudo ss -tlnp | grep 3306
sudo mysqladmin ping
```

The service should be `active (running)`. Port 3306 should be listed with `127.0.0.1`, not `0.0.0.0`. `ping` should answer `mysqld is alive`.

## Common Errors and Troubleshooting

**"ERROR 1698 (28000): Access denied for user 'root'@'localhost'"**
You used `mysql -u root` without `sudo` while root uses `auth_socket`. Use `sudo mysql`.

**"ERROR 1045 (28000): Access denied ... (using password: YES)"**
The password is wrong, or the user does not exist for that host.

**"ERROR 1524 (HY000): Plugin 'mysql_native_password' is not loaded"**
A command or old dump asks for a plugin that is off in MySQL 8.4. Use `caching_sha2_password`.

**"Can't connect to local MySQL server through socket"**
The service is not running. Read `sudo journalctl -u mysql -n 50` and `/var/log/mysql/error.log`.

**MySQL stops at random on a small server**
It may have run out of memory. Check with `sudo dmesg | grep -i 'killed process'`, and add memory or swap.

## Security Best Practices

- Never open port 3306 to the internet. For remote access, use an SSH tunnel:

```bash
ssh -L 3307:127.0.0.1:3306 your_user@your_server_ip
```

While it is open, connect a desktop client to `127.0.0.1`, port `3307`.

- Use a different password on every server.
- Give each application its own user.
- Set up backups before you need them: [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md).

## Useful Related Commands

```bash
sudo systemctl restart mysql         # restart (drops connections)
sudo tail -f /var/log/mysql/error.log
sudo mysql -e "SHOW DATABASES;"      # run one statement and exit
sudo mysql -e "SHOW PROCESSLIST;"    # current connections
```

## Conclusion

MySQL is installed, limited to the local machine, and has an administrator account that only a sudo user can reach. Next, create a database and a user for your application.

## Related Articles

- [Create MySQL Databases and Users with Safe Privileges](./create-mysql-databases-and-users.md)
- [Back Up MySQL Databases with mysqldump and Cron](../backup-recovery/backup-mysql-database.md)
- [Install and Secure phpMyAdmin with Nginx](../phpmyadmin/install-phpmyadmin-with-nginx.md)
