---
title: "Linux File Permissions for Web Apps: chmod and chown Explained"
slug: "linux-file-permissions-for-web-apps"
description: "Fix permission denied errors the right way. Learn which user needs access, how to set chmod and chown, and why 777 is dangerous."
category: "VPS & Linux"
tags:
  - linux
  - permissions
  - chmod
  - chown
  - nginx
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

"Permission denied" is among the most common problems when hosting a website, and `chmod 777` is the most common wrong answer. This guide explains who needs access to your files and how to grant exactly that.

## What You Will Learn

- How to read the output of `ls -l`
- Which user your web server runs as
- How to set ownership and permissions for a web application
- Why 777 is dangerous, and what to use instead

## Prerequisites

- A Linux server with a website under `/var/www`
- A user with sudo rights
- Basic comfort with the terminal

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS. The tools are standard, so other distributions work the same way, though the web server's username may differ
- Example path: `/var/www/example`. Replace it with your own project
- Example user: `your_user`, the account you deploy with

## Step-by-Step Instructions

### Step 1: Read the current permissions

```bash
ls -l /var/www/example
```

```text
drwxrwxr-x 5 your_user www-data 4096 Jan 10 12:00 storage
-rw-r--r-- 1 your_user www-data  512 Jan 10 12:00 composer.json
```

The first character is the type: `d` for a directory, `-` for a file. The next nine are three groups of three, for the **owner**, the **group**, and **everyone else**. In each group, `r` is read, `w` is write, and `x` is execute. On a directory, `x` means permission to enter it.

The numbers used with `chmod` are sums: read is 4, write is 2, execute is 1. So 7 is `rwx`, 6 is `rw-`, and 5 is `r-x`.

### Step 2: Find the web server's user

```bash
grep '^user' /etc/nginx/nginx.conf
```

On Ubuntu the answer is `user www-data;`. PHP-FPM uses `www-data` by default too. On some other systems it is `nginx`, so check instead of guessing: giving files to a user that does not exist on your system fails.

### Step 3: Set the ownership

```bash
sudo chown -R your_user:www-data /var/www/example
```

- `your_user` owns the files, so you can deploy without `sudo`.
- The group `www-data` lets the web server read them.
- `-R` applies the change to everything inside.

**Warning:** double-check the path before any recursive `chown` or `chmod`. Running one on `/` or `/var` can break the whole system.

### Step 4: Set the base permissions

```bash
sudo find /var/www/example -type d -exec chmod 755 {} \;
sudo find /var/www/example -type f -not -path '*/node_modules/*' -not -path '*/vendor/bin/*' -exec chmod 644 {} \;
```

Directories get 755, so they can be entered. Files get 644: you can edit, others can read. The exclusions keep the executable bit on command-line tools inside `node_modules` and `vendor/bin`. If your project has its own shell scripts, mark them executable again with `chmod +x script.sh`.

### Step 5: Allow writing only where it is needed

Applications need to write to a few directories, such as uploads, caches and logs. Grant write access only there:

```bash
sudo chown -R your_user:www-data /var/www/example/public/upload
sudo chmod -R u=rwX,g=rwX,o=rX /var/www/example/public/upload
```

The capital `X` adds execute permission to directories but not to ordinary files. It gives the same result as 775 for directories and 664 for files, in one command.

To make new files inherit the group automatically, set the setgid bit on the directories:

```bash
sudo find /var/www/example/public/upload -type d -exec chmod g+s {} \;
```

## Configuration Options Explained

Common modes for web projects:

- `755`: directories the web server only reads
- `644`: normal files
- `775`: directories the web server must write to, when its group is `www-data`
- `664`: files the web server must modify
- `600`: private files such as keys, readable only by the owner
- `640`: an `.env` file owned by you and readable by the `www-data` group

Two modes to avoid:

- **`777`** lets every account and every compromised process on the server change your files. If an attacker can write a PHP file into a public directory, they can run code.
- **`766`** on a directory gives the group and others no `x`, so they cannot enter it. It breaks access while still being too open.

## How to Verify the Permissions

Test as the web server's own user:

```bash
sudo -u www-data test -r /var/www/example/public/index.php && echo "can read"
sudo -u www-data touch /var/www/example/public/upload/.write-test && echo "can write"
sudo rm /var/www/example/public/upload/.write-test
```

To see the permissions of every directory on the way to a file:

```bash
namei -l /var/www/example/public/index.php
```

One parent directory without `x` for the web server is enough to block everything below it.

## Common Errors and Troubleshooting

**Nginx returns 403 Forbidden**
The web server cannot read the file or enter a parent directory. Run `namei -l` on the path. Projects stored under `/home/your_user` often fail here, because home directories are private by default on current Ubuntu.

**"chown: invalid user: 'nginx:nginx'"**
That user does not exist on your system. Ubuntu's Nginx package uses `www-data`.

**Uploads work, then fail after a deployment**
The deployment ran as root, so new files belong to root. Deploy as your normal user, or run the `chown` command again afterwards.

**"Operation not permitted"**
Only root can change a file's owner. Add `sudo`.

## Security Best Practices

- Treat 777 as a sign that the *owner* is wrong, and fix the owner.
- Keep the application code read-only for the web server. Only uploads, caches and logs should be writable.
- Do not let the web server execute PHP from an upload directory.
- Protect secrets: `sudo chown your_user:www-data .env && sudo chmod 640 .env`.

## Useful Related Commands

```bash
stat -c '%A %a %U:%G %n' file        # permissions in both formats, with owner
find /var/www -type d -perm -o+w     # find world-writable directories
ps -eo user,comm | grep -E 'nginx|php-fpm' | sort -u   # users running the web stack
```

## Conclusion

Most permission problems come down to one question: which user is trying to do what? Give your deploy user ownership, give the web server's group read access, and allow writing only in the few directories that need it.

## Related Articles

- [Deploy Laravel on an Ubuntu VPS](../php-laravel/deploy-laravel-on-ubuntu-vps.md)
- [Fix PM2 and Next.js Permission Denied (EACCES) Errors](../troubleshooting/fix-pm2-permission-denied-errors.md)
- [Create, Rename, Delete and Zip Directories on a Linux Server](./manage-files-and-directories.md)
