---
title: "Install PHP and PHP-FPM on Ubuntu and Manage Versions"
slug: "install-php-on-ubuntu"
description: "Install PHP-FPM with the extensions Laravel needs on Ubuntu 24.04 or 26.04, and switch or remove versions safely."
category: "PHP & Laravel"
tags:
  - php
  - php-fpm
  - ubuntu
  - laravel
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

PHP on a server comes in two parts that are easy to confuse: the **CLI**, used by commands such as `composer` and `artisan`, and **FPM**, the service that runs PHP for your web server. This guide installs both, adds the extensions Laravel needs, and shows how to manage several versions.

## What You Will Learn

- Which PHP version your Ubuntu release provides
- How to add a repository when you need another version
- How to install PHP-FPM and common extensions
- How to switch the command-line version and remove old ones

## Prerequisites

- An Ubuntu server with a sudo user: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- The PHP version your application needs. Laravel 13 requires PHP 8.3 or newer

## Required Software and Environment

- Ubuntu 24.04 LTS, which includes PHP 8.3, or 26.04 LTS, which includes PHP 8.5
- The examples use 8.5. Replace the number everywhere for another version

## Step-by-Step Instructions

### Step 1: Decide whether you need an extra repository

```bash
apt policy php8.5-fpm
```

If the candidate is a version number, Ubuntu already provides it, so go to Step 3. If it says `(none)`, or nothing is printed, add a repository first.

### Step 2: Add a repository (only if needed)

**Ubuntu 24.04:**

```bash
sudo apt install software-properties-common ca-certificates -y
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update
```

`add-apt-repository` registers the PPA, a package source maintained by Ondřej Surý, who also maintains PHP for Debian.

**Ubuntu 26.04:** this PPA contains no PHP packages for 26.04. The same maintainer publishes them at `packages.sury.org`:

```bash
curl -fsSL https://packages.sury.org/php/README.txt -o add-sury.sh
less add-sury.sh
bash add-sury.sh
sudo apt update
```

Read the script in `less` before running it. It adds the signing key and a source file for your Ubuntu version.

### Step 3: Install PHP and the extensions

```bash
sudo apt install -y php8.5-fpm php8.5-cli php8.5-mbstring php8.5-xml php8.5-curl php8.5-zip php8.5-mysql php8.5-bcmath php8.5-gd
```

- `php8.5-fpm`: the service Nginx talks to
- `php8.5-cli`: the `php` command
- `mbstring`, `xml`, `curl`: required by Laravel and most libraries
- `zip`: used by Composer to unpack packages
- `mysql`: MySQL and MariaDB access. Use `php8.5-pgsql` for PostgreSQL
- `bcmath`, `gd`: precise arithmetic and image processing

The tokenizer, which older guides install separately, is part of the common package. On a server with Nginx, avoid the plain `php8.5` package, because it can bring in Apache.

### Step 4: Start PHP-FPM

```bash
sudo systemctl enable --now php8.5-fpm
```

`enable` starts it on every boot, and `--now` also starts it immediately.

### Step 5: Choose the command-line version

With several versions installed:

```bash
sudo update-alternatives --set php /usr/bin/php8.5
```

This changes only the `php` **command**. Your website uses whichever FPM socket is named in its Nginx configuration.

### Step 6: Remove a version you no longer need

First check that no site uses it:

```bash
grep -rn "php8.2-fpm" /etc/nginx/sites-enabled/
```

If nothing is found:

```bash
sudo apt remove 'php8.2*'
sudo apt autoremove
```

Read the list of packages before confirming. The quotes stop the shell from interpreting the asterisk.

## Configuration Options Explained

Each version has separate settings for FPM and the CLI:

- `/etc/php/8.5/fpm/php.ini`: for websites
- `/etc/php/8.5/cli/php.ini`: for commands
- `/etc/php/8.5/fpm/pool.d/www.conf`: the user, socket and number of worker processes

Editing the CLI file and expecting the website to change is a classic mistake. Put your changes in a separate file so that updates do not conflict with them:

```bash
sudo nano /etc/php/8.5/fpm/conf.d/99-custom.ini
```

```ini
memory_limit = 256M
max_execution_time = 60
expose_php = Off
```

Reload to apply it: `sudo systemctl reload php8.5-fpm`.

## How to Verify the Installation

```bash
php -v
php -m
systemctl status php8.5-fpm --no-pager
ls /run/php/
```

You should see the expected version, the extensions in the list, the service `active (running)`, and a socket such as `php8.5-fpm.sock`.

## Common Errors and Troubleshooting

**"Unable to locate package php8.5-fpm"**
Your Ubuntu release does not include it and the repository is missing or empty. Repeat Step 2 for your release, and run `sudo apt update`.

**"Call to undefined function mb_strlen()"**
An extension is missing for the version in use. Install it, then reload FPM.

**The browser shows a different version from php -v**
The CLI and the website use different versions. Change the socket in the Nginx configuration.

**Apache starts unexpectedly**
A package installed it. Run `sudo systemctl disable --now apache2` to free port 80.

## Security Best Practices

- Use a PHP version that still receives security updates.
- Remove old versions after upgrading.
- Keep `display_errors` off in production, which is the default in Ubuntu's FPM configuration.
- Do not leave a `phpinfo()` page on a public site. It reveals your configuration.

## Useful Related Commands

```bash
php --ini                                # which configuration files the CLI loads
sudo php-fpm8.5 -t                       # test the FPM configuration
php -r 'echo ini_get("memory_limit"), "\n";'
sudo tail -f /var/log/php8.5-fpm.log     # FPM log
```

## Conclusion

Remember that the CLI and FPM are separate, each with its own version and settings. Next, install Composer and connect PHP-FPM to Nginx.

## Related Articles

- [Install Composer on Ubuntu with Checksum Verification](./install-composer-on-ubuntu.md)
- [Configure Nginx and PHP-FPM for Laravel](../nginx/nginx-laravel-php-fpm-configuration.md)
- [Deploy Laravel on an Ubuntu VPS](./deploy-laravel-on-ubuntu-vps.md)
