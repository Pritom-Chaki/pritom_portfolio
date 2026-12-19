---
title: "Run Laravel on Shared Hosting Without Exposing .env"
slug: "laravel-shared-hosting-htaccess-public"
description: "Serve Laravel's public directory on shared hosting with a symlink or .htaccess, and check that private files stay private."
category: "PHP & Laravel"
tags:
  - laravel
  - shared-hosting
  - htaccess
  - apache
  - security
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Laravel expects the web server to serve its `public` directory. On shared hosting you often cannot change that: the server always serves `public_html`. This guide explains two ways to handle it, with the safer one first.

## What You Will Learn

- Why the project root must not be public
- How to use a symbolic link so that only `public` is served
- How to redirect requests with `.htaccess` when a link is not possible
- How to test that private files are protected

## Prerequisites

- A shared hosting account running Apache or LiteSpeed
- A Laravel project with its dependencies installed
- SSH access for Method 1. File manager access is enough for Method 2

## Required Software and Environment

- Apache with `mod_rewrite` and `.htaccess` files enabled, or LiteSpeed, which understands the same rules
- A PHP version that supports your Laravel version, chosen in the hosting panel
- This does not apply to Nginx. There, use [Configure Nginx and PHP-FPM for Laravel](../nginx/nginx-laravel-php-fpm-configuration.md)

**First check the panel.** Many hosts let you set the document root of a domain. If yours does, set it to the project's `public` directory and skip the rest.

## Step-by-Step Instructions

### Method 1: Link public_html to the public directory

Keep the project outside the web directory and replace `public_html` with a link. Many shared hosts use a custom SSH port, shown in their panel:

```bash
ssh -p your_port your_user@your_host
ls -la ~/public_html
```

If it has contents, keep them by renaming the directory. Then create the link:

```bash
mv ~/public_html ~/public_html_backup
ln -s ~/example/public ~/public_html
```

The project lives in `~/example`, and only `~/example/public` can be reached from the web. Some hosts use a path such as `~/domains/example.com/public_html`, so adjust it to match.

### Method 2: Rewrite requests with .htaccess

If links are not allowed and the whole project must sit in `public_html`, create a `.htaccess` file in the **project root**, next to `artisan`:

```apache
RewriteEngine On
RewriteRule ^(.*)$ public/$1 [L]
```

Every request is sent into `public`, where Laravel's own `.htaccess` takes over. Leave that second file as it is. If it is missing, the rewrite can loop.

Then add a second layer of protection to the same file:

```apache
<FilesMatch "^\.">
    Require all denied
</FilesMatch>

<FilesMatch "^(artisan|composer\.(json|lock)|package(-lock)?\.json)$">
    Require all denied
</FilesMatch>

Options -Indexes
```

## Configuration Options Explained

- `RewriteEngine On` activates rewriting in this directory.
- `^(.*)$` matches any path and captures it, and `public/$1` places it under `public`.
- `[L]` stops processing further rules in this pass.
- `Require all denied` refuses access to matching files.
- `Options -Indexes` prevents directory listings.

**Why there is no `IfModule` wrapper:** this rule is often written inside `<IfModule mod_rewrite.c>`. That means "if the module is missing, carry on silently". Here, carrying on means serving your project root, including `.env`, to anyone. Without the wrapper, the site returns an error instead, which is the safer failure.

## How to Verify the Protection

Do this immediately after uploading:

```bash
curl -I https://example.com/
curl -I https://example.com/.env
curl -I https://example.com/composer.json
curl -I https://example.com/storage/logs/laravel.log
```

The first should succeed. **None of the others may return 200.**

If `.env` was reachable even briefly, treat every secret in it as exposed. Change the database password, API keys and mail credentials.

## Common Errors and Troubleshooting

**500 Internal Server Error straight after adding the file**
A directive is not allowed or is misspelled. Some hosts forbid `Options`, so remove that line first and check the error log in the panel.

**404 on everything except the home page**
`public/.htaccess` is missing. Upload tools often skip hidden files. Copy it from a new Laravel project.

**"Request exceeded the limit of 10 internal redirects"**
The rewrite is looping, again usually because `public/.htaccess` is missing.

**CSS and images are missing**
Check `APP_URL`, and create URLs with `asset()` or Vite instead of hard-coded `/public/...` paths.

**403 Forbidden with Method 1**
The host does not follow links outside `public_html`. Use Method 2 or ask support.

## Security Best Practices

- Prefer changing the document root or Method 1. Files that are never served cannot leak.
- Set `APP_DEBUG=false`.
- Do not upload `.git`, database dumps or archives.
- Repeat the four `curl` checks after every change to the hosting configuration.

## Useful Related Commands

```bash
ls -la public/.htaccess        # confirm the hidden file was uploaded
php -v                         # the PHP version used on the command line
php artisan optimize:clear     # clear caches that contain old paths
```

## Conclusion

Laravel runs well on shared hosting as long as only `public` is exposed. Change the document root if you can, use a link if you cannot, and keep the rewrite rule as a last resort that you always test.

## Related Articles

- [Deploy Laravel on an Ubuntu VPS](./deploy-laravel-on-ubuntu-vps.md)
- [Configure Nginx and PHP-FPM for Laravel](../nginx/nginx-laravel-php-fpm-configuration.md)
- [SSH Keys, Custom Ports and Hardening on Ubuntu](../vps-linux/ssh-login-and-hardening.md)
