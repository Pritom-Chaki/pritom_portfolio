---
title: "Install phpMyAdmin Manually from the Official Release"
slug: "install-phpmyadmin-manually"
description: "Install the official phpMyAdmin release for older PHP versions: download, verify, configure, protect and upgrade it."
category: "phpMyAdmin"
tags:
  - phpmyadmin
  - php
  - mysql
  - nginx
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

The packaged phpMyAdmin is the easiest to maintain, but sometimes you need the official release: your server runs an older PHP version, or the distribution's package is behind. This guide installs it by hand, with the configuration the package would otherwise do for you.

## What You Will Learn

- How to choose a version that fits your PHP
- How to download and verify the official archive
- How to create the required secret and temporary directory
- How to upgrade a manual installation

## Prerequisites

- Nginx, PHP-FPM and MySQL or MariaDB running
- A database user with a password: [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)

Use the packaged version if you can: [Install and Secure phpMyAdmin with Nginx](./install-phpmyadmin-with-nginx.md). With a manual installation, **you** are responsible for every security update.

## Required Software and Environment

- Ubuntu, with `wget`, `unzip` and `openssl`
- PHP with the `mbstring`, `zip`, `gd` and `curl` extensions

**Which version to choose:** phpMyAdmin 5.2.3 supports PHP 7.2 and newer, so it also works on PHP 7.4. There is no need for older releases such as 5.1.3, which lack later fixes. PHP 7.4 itself stopped receiving updates in 2022, so plan an upgrade.

## Step-by-Step Instructions

### Step 1: Remove the packaged version, if present

```bash
dpkg -l phpmyadmin
sudo apt remove phpmyadmin
ls -ld /var/www/html/phpmyadmin
```

If the last command shows a link left over from the package, remove only the link with `sudo rm /var/www/html/phpmyadmin`, without a trailing slash.

### Step 2: Download and verify

```bash
cd /tmp
VERSION=5.2.3
wget https://files.phpmyadmin.net/phpMyAdmin/${VERSION}/phpMyAdmin-${VERSION}-all-languages.zip
wget https://files.phpmyadmin.net/phpMyAdmin/${VERSION}/phpMyAdmin-${VERSION}-all-languages.zip.sha256
sha256sum -c phpMyAdmin-${VERSION}-all-languages.zip.sha256
```

The last command must print `OK`. Check `phpmyadmin.net/downloads` for the current version, and change `VERSION` to match.

### Step 3: Unpack it

```bash
sudo apt install unzip -y
sudo unzip -q phpMyAdmin-${VERSION}-all-languages.zip -d /var/www/html/
sudo mv /var/www/html/phpMyAdmin-${VERSION}-all-languages /var/www/html/phpmyadmin
sudo rm -rf /var/www/html/phpmyadmin/setup
```

The `setup` directory is an installation helper you do not need, and the documentation advises removing it.

### Step 4: Create the configuration

```bash
cd /var/www/html/phpmyadmin
sudo cp config.sample.inc.php config.inc.php
openssl rand -hex 32
sudo nano config.inc.php
```

`openssl rand -hex 32` prints 64 hexadecimal characters. Put them in the existing `blowfish_secret` line:

```php
$cfg['blowfish_secret'] = sodium_hex2bin('paste_the_64_characters_here');
```

This secret encrypts the login cookie. Generate your own, and never copy one from a tutorial.

### Step 5: Set ownership and the temporary directory

```bash
sudo chown -R root:www-data /var/www/html/phpmyadmin
sudo find /var/www/html/phpmyadmin -type d -exec chmod 755 {} \;
sudo find /var/www/html/phpmyadmin -type f -exec chmod 644 {} \;
sudo chmod 640 /var/www/html/phpmyadmin/config.inc.php
sudo install -d -o www-data -g www-data -m 700 /var/www/html/phpmyadmin/tmp
```

Root owns the code, so a compromised web process cannot change it. Only `tmp`, used for caching templates, is writable. Many guides give everything to `www-data`, which is less safe and not needed.

### Step 6: Configure Nginx

Use the `location ^~ /phpmyadmin` block from [Install and Secure phpMyAdmin with Nginx](./install-phpmyadmin-with-nginx.md), including its password protection. Add `tmp` to the list of denied directories, and set the socket for your PHP version. Then run:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## Configuration Options Explained

Useful settings in `config.inc.php`:

- `$cfg['Servers'][$i]['auth_type'] = 'cookie';` shows a login form. Never use `config`, which stores the password in the file and logs everyone in.
- `$cfg['Servers'][$i]['host'] = 'localhost';` is the database server.
- `$cfg['Servers'][$i]['AllowRoot'] = false;` refuses root logins. Recommended.

## How to Verify the Installation

Open `https://example.com/phpmyadmin/` and log in. The version is shown on the home page, and warnings about the secret or temporary directory appear at the bottom. There should be none.

```bash
curl -I https://example.com/phpmyadmin/setup/
curl -I https://example.com/phpmyadmin/tmp/
```

Neither may return `200`.

## Common Errors and Troubleshooting

**"The configuration file needs a valid key for cookie encryption"**
The secret is missing or the wrong length. It must be 32 bytes, which is 64 hexadecimal characters inside `sodium_hex2bin()`.

**"Call to undefined function sodium_hex2bin()"**
The sodium extension is missing for this PHP version. Install it, then reload PHP-FPM.

**"The $cfg['TempDir'] (./tmp/) is not accessible"**
Repeat the last command of Step 5.

**A blank page or 500 error**
Read the Nginx and PHP-FPM logs. Often an extension is missing.

## Security Best Practices

- Follow the phpMyAdmin news page. No `apt upgrade` will update this copy.
- Keep a second barrier in front of it: a page password, an IP limit or an SSH tunnel.
- Use HTTPS only.
- Delete the installation when you no longer need it.

## Useful Related Commands

To upgrade, unpack the new version next to the old one, copy the configuration, and swap them:

```bash
sudo cp /var/www/html/phpmyadmin/config.inc.php /var/www/html/phpMyAdmin-new/
sudo mv /var/www/html/phpmyadmin ~/phpmyadmin-old
sudo mv /var/www/html/phpMyAdmin-new /var/www/html/phpmyadmin
```

Here `phpMyAdmin-new` stands for the directory you unpacked. Repeat Step 5 and remove `setup` again. Delete the old copy once the new one works.

## Conclusion

A manual installation works with nearly any PHP version, in exchange for your attention to updates. When the distribution's package meets your needs, choose that instead.

## Related Articles

- [Install and Secure phpMyAdmin with Nginx](./install-phpmyadmin-with-nginx.md)
- [Install PHP and PHP-FPM on Ubuntu and Manage Versions](../php-laravel/install-php-on-ubuntu.md)
- [Create MySQL Databases and Users with Safe Privileges](../mysql/create-mysql-databases-and-users.md)
