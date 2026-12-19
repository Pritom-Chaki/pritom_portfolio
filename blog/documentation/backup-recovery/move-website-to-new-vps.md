---
title: "Move a Website to a New VPS with Minimal Downtime"
slug: "move-website-to-new-vps"
description: "Migrate a site to a new server: files, databases, Nginx and SSL, with testing before the DNS change."
category: "Backup & Recovery"
tags:
  - vps
  - migration
  - nginx
  - mysql
  - dns
difficulty: "Advanced"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Moving a site to a new server is mostly preparation. With the right order, visitors notice little or nothing. This guide covers the files, the database, the web server configuration, HTTPS and the final DNS change.

## What You Will Learn

- What to collect from the old server
- How to copy uploads, databases and configuration
- How to test the new server before switching
- How to keep the interruption short

## Prerequisites

- SSH access to both servers
- Access to the domain's DNS settings
- The application's code in a Git repository

## Required Software and Environment

- Ubuntu LTS on the new server, prepared as in [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- Roughly the same versions of PHP, Node.js and MySQL as the old one
- Replace `old_server_ip`, `new_server_ip`, `example.com` and the paths

## Step-by-Step Instructions

### Step 1: Lower the DNS TTL

At least a day before the move, reduce the TTL of the domain's A record to 300 seconds. The TTL is how long others remember the old address, so a low value makes the switch fast.

### Step 2: List what the old server runs

```bash
ls -l /etc/nginx/sites-enabled/
pm2 status
sudo crontab -l; crontab -l
sudo mysql -e "SHOW DATABASES;"
php -v; node -v; mysql --version
du -sh /var/www/*
```

This shows the sites, processes, scheduled jobs, databases, versions and sizes. Scheduled jobs are the most commonly forgotten part.

### Step 3: Install the software on the new server

Install only what you need: [How to Install Nginx on an Ubuntu VPS](../nginx/install-nginx-on-ubuntu-vps.md), [Install PHP and PHP-FPM on Ubuntu and Manage Versions](../php-laravel/install-php-on-ubuntu.md), [How to Install Node.js and npm on Ubuntu](../nodejs/install-nodejs-on-ubuntu.md), [How to Install and Secure MySQL on Ubuntu](../mysql/install-mysql-on-ubuntu.md).

### Step 4: Deploy the code

Clone it from Git instead of copying the old directory. You avoid carrying over old builds and unknown changes. Follow [Deploy from GitHub to a VPS with Deploy Keys](../deployment-devops/deploy-from-github-to-vps.md).

First check the old server for work that was never committed:

```bash
git -C /var/www/example status --short
```

### Step 5: Copy the files that are not in Git

These are usually `.env` and the uploads. On the **old** server:

```bash
rsync -avz --partial /var/www/example/public/upload/ your_user@new_server_ip:/var/www/example/public/upload/
scp /var/www/example/.env your_user@new_server_ip:/var/www/example/.env
```

Keep the same `APP_KEY` for Laravel, or existing encrypted data becomes unreadable. Then set the ownership, as described in [Linux File Permissions for Web Apps: chmod and chown Explained](../vps-linux/linux-file-permissions-for-web-apps.md).

### Step 6: Copy the database

On the old server, export and send it:

```bash
sudo mysqldump --single-transaction --routines --triggers --events example_db | gzip > ~/example_db.sql.gz
scp ~/example_db.sql.gz your_user@new_server_ip:~/
```

On the new one, create the database and user, then import:

```bash
zcat ~/example_db.sql.gz | sudo mysql example_db
```

### Step 7: Copy the configuration

Copy the Nginx files as a reference, and review each one before enabling it:

```bash
scp -r /etc/nginx/sites-available your_user@new_server_ip:~/nginx-old
```

Update the paths and the PHP socket version. If a file refers to certificates that do not exist yet, `nginx -t` fails. Start with the port 80 version, and add HTTPS in Step 9.

### Step 8: Test before changing DNS

Make **your own computer** use the new server. Add this line to the hosts file, which is `/etc/hosts` on macOS and Linux, or `C:\Windows\System32\drivers\etc\hosts` on Windows (edit it as administrator):

```text
new_server_ip example.com www.example.com
```

Or test a single request:

```bash
curl -I --resolve example.com:80:new_server_ip http://example.com/
```

Log in, upload a file, submit a form and check the logs. Remove the hosts line afterwards.

### Step 9: Switch

1. Put the old site into maintenance mode, so that no new data is written there.
2. Repeat the `rsync` from Step 5 and the database copy from Step 6. This brings over the latest changes.
3. Change the A record to the new address. Update the AAAA record too, or delete it.
4. When DNS shows the new address, request the certificate: [Free SSL with Let's Encrypt and Certbot on Nginx](../nginx/ssl-certificate-lets-encrypt-certbot-nginx.md).
5. Start the scheduled jobs on the new server and stop them on the old one.

To avoid a short time without HTTPS, you can copy `/etc/letsencrypt` from the old server as root before switching, keeping its symbolic links, for example as a `tar` archive.

## Configuration Options Explained

- **`rsync` and the trailing slash:** `upload/` copies the contents, and `upload` copies the directory itself.
- **Repeating `rsync`** sends only what changed, so the final copy is quick.
- **Never run both servers with active scheduled jobs.** Customers could receive every email twice.

## How to Verify the Move

```bash
dig +short example.com
curl -I https://example.com
sudo tail -f /var/log/nginx/access.log
```

`dig` should return the new address. Watch the access log on both servers. When the old one is quiet, the switch is complete.

## Common Errors and Troubleshooting

**The site works for some people only**
DNS is still updating. Keep the old server running in maintenance mode.

**502 after the move**
The PHP socket version or application port differs. Compare the configuration with `ls /run/php/` and `pm2 status`.

**Uploaded images are missing**
Check the copy and the permissions. In Laravel, run `php artisan storage:link` again, because the link is not in Git.

**Certbot fails**
DNS does not point to the new server yet, or an old AAAA record remains.

**Emails are not sent**
Some providers block port 25 on new servers. Use an email service on port 587.

## Security Best Practices

- Use new passwords on the new server instead of carrying old ones over.
- Delete dumps and archives from both servers.
- Keep the old server for one or two weeks, then take a last backup and delete it. Forgotten servers stop getting updates.
- Remove old server addresses from firewall rules and access lists.

## Useful Related Commands

```bash
rsync -avzn source/ user@host:/path/    # -n previews without copying
sha256sum example_db.sql.gz             # compare on both servers
pm2 save                                # store the process list on the new server
```

## Conclusion

Prepare everything, test with the hosts file, do a last synchronisation, then change DNS. The switch itself takes minutes, because all the hard work is already done.

## Related Articles

- [Transfer Files to and from a VPS with SCP and Rsync](../vps-linux/transfer-files-with-scp-and-rsync.md)
- [Back Up MySQL Databases with mysqldump and Cron](./backup-mysql-database.md)
- [Free SSL with Let's Encrypt and Certbot on Nginx](../nginx/ssl-certificate-lets-encrypt-certbot-nginx.md)
