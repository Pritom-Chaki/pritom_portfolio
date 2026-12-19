---
title: "Configure Nginx and PHP-FPM for Laravel"
slug: "nginx-laravel-php-fpm-configuration"
description: "A secure Nginx server block for Laravel, explained line by line, with upload limits and fixes for 502 and 404 errors."
category: "Nginx"
tags:
  - nginx
  - laravel
  - php-fpm
  - php
  - ubuntu
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Nginx cannot run PHP. It serves files itself and passes PHP requests to a separate service, PHP-FPM. This guide connects the two for a Laravel application, and adjusts the upload limits that usually need changing.

## What You Will Learn

- How to write a server block for Laravel
- How to find the right PHP-FPM socket
- How to raise upload limits in both Nginx and PHP
- How to fix 502, 404 and "File not found" errors

## Prerequisites

- Nginx installed: [How to Install Nginx on an Ubuntu VPS](./install-nginx-on-ubuntu-vps.md)
- PHP with FPM installed: [Install PHP and PHP-FPM on Ubuntu and Manage Versions](../php-laravel/install-php-on-ubuntu.md)
- A Laravel project on the server, here in `/var/www/example`

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- PHP-FPM. The examples use 8.5, so replace it with your version. Laravel 13 needs PHP 8.3 or newer
- Replace `api.example.com` with your domain

## Step-by-Step Instructions

### Step 1: Find the PHP-FPM socket

```bash
ls /run/php/
```

The output includes a file such as `php8.5-fpm.sock`. Nginx sends PHP requests through it, so the name in your configuration must match **exactly**. `/var/run/php/` is the same place, because `/var/run` is a link to `/run`.

### Step 2: Create the server block

```bash
sudo nano /etc/nginx/sites-available/api.example.com
```

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name api.example.com;

    root /var/www/example/public;
    index index.php;
    charset utf-8;

    client_max_body_size 20m;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ ^/index\.php(/|$) {
        fastcgi_pass unix:/run/php/php8.5-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }

    access_log /var/log/nginx/example_access.log;
    error_log  /var/log/nginx/example_error.log;
}
```

### Step 3: Enable the site

```bash
sudo ln -s /etc/nginx/sites-available/api.example.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### Step 4: Raise the PHP upload limits

The Nginx limit above is only half of the job. PHP has its own limits, and the smallest one wins.

```bash
sudo nano /etc/php/8.5/fpm/conf.d/99-uploads.ini
```

```ini
upload_max_filesize = 20M
post_max_size = 25M
```

```bash
sudo systemctl reload php8.5-fpm
```

Make `post_max_size` larger than `upload_max_filesize`, because a request holds the file and the other form fields.

## Configuration Options Explained

- `root .../public` is the most important line. Laravel's front controller lives in `public`. Pointing at the project root would expose `.env`, logs and source code.
- `try_files ... /index.php?$query_string` serves real files directly and sends everything else to Laravel's router.
- `location ~ ^/index\.php(/|$)` runs only Laravel's entry point. Many examples use `\.php$`, which runs **any** PHP file under the root, including one an attacker managed to upload.
- `fastcgi_pass` is the PHP-FPM socket.
- `SCRIPT_FILENAME` tells PHP which file to run. `$realpath_root` resolves symbolic links, which helps with deployments that switch a link between releases.
- `location ~ /\.(?!well-known).*` blocks hidden files such as `.env` and `.git`, while still allowing the directory used for SSL validation.

If the site must run other PHP files, such as a legacy script, use `location ~ \.php$` and add `try_files $uri =404;` inside it.

## How to Verify the Configuration

```bash
curl -I http://api.example.com
curl -I http://api.example.com/.env
curl -s http://api.example.com/up -o /dev/null -w '%{http_code}\n'
```

- The first should return a response from Laravel.
- The second must **not** return 200. Expect 403 or 404.
- The third calls the health route that new Laravel applications define, and should print `200`.

## Common Errors and Troubleshooting

**502 Bad Gateway**
Nginx cannot reach PHP-FPM. The error log usually says "No such file or directory" for the socket, meaning the version in `fastcgi_pass` does not match the installed one. Check `ls /run/php/` and `systemctl status php8.5-fpm`. This is common after a PHP upgrade.

**"File not found." as plain text**
PHP-FPM received a path that does not exist. Check `root` and `SCRIPT_FILENAME`.

**The home page works, but every other route is 404**
The `try_files` line is missing or wrong.

**500 error and an empty page**
Laravel probably cannot write to `storage`. See [Deploy Laravel on an Ubuntu VPS](../php-laravel/deploy-laravel-on-ubuntu-vps.md) for the permissions, and read `storage/logs/laravel.log`.

**"conflicting server name" warning**
The same domain is defined in two blocks on the same port. Nginx silently ignores one, so your edits may appear to do nothing. Keep one block per domain.

**PHP code is downloaded or shown as text**
No `location` block is handling PHP. Disable the site until it is fixed, because this exposes source code.

## Security Best Practices

- Never point `root` at the project directory.
- Set `APP_DEBUG=false` in production. Debug pages can reveal configuration.
- Keep one PHP-FPM version in use per site, and remove versions that no longer receive security updates.
- Add HTTPS: [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md).

## Useful Related Commands

```bash
sudo php-fpm8.5 -t                              # test the PHP-FPM configuration
sudo systemctl reload php8.5-fpm                # apply PHP configuration changes
sudo tail -f /var/log/nginx/example_error.log   # follow this site's errors
sudo -u www-data test -r /var/www/example/public/index.php && echo ok
```

## Conclusion

Three things make this work: `root` points at `public`, unknown paths fall through to `index.php`, and the socket name matches your PHP version. Most problems come from one of them.

## Related Articles

- [Install PHP and PHP-FPM on Ubuntu and Manage Versions](../php-laravel/install-php-on-ubuntu.md)
- [Deploy Laravel on an Ubuntu VPS](../php-laravel/deploy-laravel-on-ubuntu-vps.md)
- [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md)
