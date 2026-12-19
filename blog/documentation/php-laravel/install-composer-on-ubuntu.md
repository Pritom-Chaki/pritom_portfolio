---
title: "Install Composer on Ubuntu with Checksum Verification"
slug: "install-composer-on-ubuntu"
description: "Install Composer system-wide on Ubuntu, verify the installer, and use the right options in production."
category: "PHP & Laravel"
tags:
  - composer
  - php
  - ubuntu
  - laravel
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Composer is PHP's dependency manager. Laravel and nearly every modern PHP project need it. This guide installs the official release, including the checksum step that many quick guides leave out.

## What You Will Learn

- How to download and verify the Composer installer
- How to make `composer` available everywhere
- Which options to use on a production server
- Why `--ignore-platform-reqs` is usually a bad idea

## Prerequisites

- PHP CLI with the `mbstring`, `curl`, `xml` and `zip` extensions: [Install PHP and PHP-FPM on Ubuntu and Manage Versions](./install-php-on-ubuntu.md)
- A user with sudo rights

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- `unzip` and `git`, which Composer uses to fetch packages

## Step-by-Step Instructions

### Step 1: Install the helper tools

```bash
sudo apt install unzip git -y
```

### Step 2: Download the installer

```bash
cd ~
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
```

`php -r` runs a line of PHP. This one saves the installer as `composer-setup.php`.

### Step 3: Verify it

```bash
EXPECTED="$(php -r 'copy("https://composer.github.io/installer.sig", "php://stdout");')"
ACTUAL="$(php -r "echo hash_file('sha384', 'composer-setup.php');")"
[ "$EXPECTED" = "$ACTUAL" ] && echo "Installer verified" || echo "Installer corrupt: delete it"
```

This compares the file with the checksum published by the Composer project. **Continue only if it prints "Installer verified".** Fetching the expected value is better than copying one from an article, because it changes with each installer release.

### Step 4: Install Composer for all users

```bash
sudo php composer-setup.php --install-dir=/usr/local/bin --filename=composer
rm composer-setup.php
```

- `--install-dir` puts it in a directory that is on everyone's `PATH`.
- `--filename=composer` lets you type `composer` instead of `composer.phar`.

You can get the same result by running the installer without options and then `sudo mv composer.phar /usr/local/bin/composer`.

### Step 5: Install a project's dependencies

In the project directory, as your **normal user**:

```bash
composer install
```

On a production server:

```bash
composer install --no-dev --optimize-autoloader
```

- `--no-dev` leaves out testing and debugging packages.
- `--optimize-autoloader` builds a faster class map.

## Configuration Options Explained

- `composer.json` lists the packages you want and the allowed versions.
- `composer.lock` records the exact versions installed. Commit it.
- `composer install` follows the lock file. Use it on servers.
- `composer update` looks for newer versions and rewrites the lock file. Use it only in development.

**About `--ignore-platform-reqs`:** this option skips the check that your PHP version and extensions fit the packages. The installation succeeds, and then the application may crash at runtime. Install the missing extension instead. If you must ignore one, limit it, for example on Windows where `pcntl` does not exist:

```bash
composer install --ignore-platform-req=ext-pcntl
```

## How to Verify the Installation

```bash
composer --version
which composer
composer diagnose
```

You should see version 2, `/usr/local/bin/composer`, and mostly `OK` results from `diagnose`.

## Common Errors and Troubleshooting

**"Your requirements could not be resolved to an installable set of packages"**
Read the lines below it. Often they name a missing extension ("requires ext-gd") or the wrong PHP version. Remember that Composer uses the **CLI** version of PHP.

**"Do not run Composer as root/super user!"**
Run it as your normal user. If the directory belongs to root, fix the ownership first.

**"Killed" or "Allowed memory size exhausted"**
Use `composer install` with a lock file rather than `update`, which needs much more memory, or add swap space to the server.

**"Failed to download ... from dist"**
`unzip` or the PHP `zip` extension is missing.

## Security Best Practices

- Do not run Composer with `sudo` in a project. Packages can execute code during installation.
- Run `composer audit` to list known vulnerabilities in your dependencies.
- Point the web root at `public`, so that the `vendor` directory cannot be reached from a browser.

## Useful Related Commands

```bash
composer require vendor/package    # add a package
composer show --direct             # list the packages you asked for
composer outdated --direct         # check for newer versions
composer dump-autoload             # rebuild the autoloader
sudo composer self-update          # update Composer itself
```

## Conclusion

Composer is now available system-wide. On servers, use `composer install --no-dev --optimize-autoloader` with a committed lock file, and you get the same packages every time.

## Related Articles

- [Install PHP and PHP-FPM on Ubuntu and Manage Versions](./install-php-on-ubuntu.md)
- [Deploy Laravel on an Ubuntu VPS](./deploy-laravel-on-ubuntu-vps.md)
- [Laravel Artisan Commands for Migrations and Seeders](./laravel-artisan-migrations-seeders-commands.md)
