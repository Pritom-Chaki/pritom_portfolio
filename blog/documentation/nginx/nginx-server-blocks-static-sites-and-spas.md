---
title: "Nginx Server Blocks: Host Static Sites and SPAs"
slug: "nginx-server-blocks-static-sites-and-spas"
description: "Host several domains on one Nginx server, with the right try_files rule for static sites and for React or Vue single-page apps."
category: "Nginx"
tags:
  - nginx
  - server-blocks
  - spa
  - react
  - static-site
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

One Nginx server can host many websites. Each gets its own *server block*, and Nginx picks the right one by comparing the requested domain with `server_name`. This guide sets up two common kinds of site: a plain static site, and a single-page application (SPA) built with a tool such as React or Vue.

## What You Will Learn

- How to create and enable a server block
- How to host several domains on one server
- Why an SPA needs a different `try_files` rule from a static site
- How Nginx chooses a site when no name matches

## Prerequisites

- Nginx installed and running: [How to Install Nginx on an Ubuntu VPS](./install-nginx-on-ubuntu-vps.md)
- A domain with a DNS **A record** pointing at your server's IP address
- The files for your site

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- Nginx from Ubuntu's repository
- Replace `example.com` and `app.example.com` with your own domains

## Step-by-Step Instructions

### Step 1: Create the directory and a test page

```bash
sudo mkdir -p /var/www/example.com
echo '<h1>It works</h1>' | sudo tee /var/www/example.com/index.html
```

### Step 2: Create the server block

```bash
sudo nano /etc/nginx/sites-available/example.com
```

For a **static site**:

```nginx
server {
    listen 80;
    listen [::]:80;

    server_name example.com www.example.com;

    root /var/www/example.com;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

### Step 3: Enable the site

```bash
sudo ln -s /etc/nginx/sites-available/example.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

`ln -s` creates a symbolic link, so there is one real file and you always edit the copy in `sites-available`. Use the full path, and make sure the name matches the file you just created. A link to a name that does not exist makes `nginx -t` fail.

### Step 4: Add a single-page application

An SPA is built into static files, usually in a `dist` directory. Copy the build to the server and create a second file, `/etc/nginx/sites-available/app.example.com`:

```nginx
server {
    listen 80;
    listen [::]:80;

    server_name app.example.com;

    root /var/www/app/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /assets/ {
        try_files $uri =404;
        expires 1y;
        access_log off;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
```

Enable it in the same way as the first. Repeat for as many domains as you need, with one file each.

## Configuration Options Explained

- `listen 80` and `listen [::]:80` accept IPv4 and IPv6 connections.
- `server_name` lists every name the site answers to. Include the `www` form if you use it.
- `root` is the directory that holds the files.
- `index` is the file served for a directory.
- `try_files $uri $uri/ =404` looks for a file, then a directory, and otherwise returns 404.
- `try_files $uri /index.html` falls back to the application instead.

**Why the SPA needs the fallback:** its routes exist only in JavaScript. When a visitor refreshes `/users/42`, no such file exists on disk. Sending `index.html` lets the application start and display the right page.

**Why `/assets/` is separate:** build tools such as Vite put a hash in those filenames, so they are safe to cache for a year. Without the `=404` rule, a missing script would return the HTML page, causing confusing "unexpected token" errors in the browser. `index.html` uses `no-cache` so that visitors get new releases. If your tool uses another directory name, adjust the path.

**When no name matches:** Nginx uses the block marked `default_server`, or the first one it loads. On Ubuntu that is the welcome page. You can disable it:

```bash
sudo rm /etc/nginx/sites-enabled/default
```

This removes only the link. The original stays in `sites-available`.

## How to Verify the Configuration

```bash
curl -I http://example.com
curl -I http://app.example.com/any/route
```

Both should return `200 OK`. If DNS is not ready yet, test on the server by sending the name yourself:

```bash
curl -I -H "Host: example.com" http://127.0.0.1
```

## Common Errors and Troubleshooting

**The default page appears instead of your site**
The site is not enabled, Nginx was not reloaded, or `server_name` does not match. Check with `ls -l /etc/nginx/sites-enabled/`.

**403 Forbidden**
There is no `index.html` in `root`, or Nginx cannot read the directory. See [Linux File Permissions for Web Apps: chmod and chown Explained](../vps-linux/linux-file-permissions-for-web-apps.md).

**The SPA works, but refreshing a page gives 404**
The fallback to `/index.html` is missing.

**"conflicting server name ... ignored"**
Two enabled files use the same name on the same port. Remove or correct one of them.

**"open() ... failed (2: No such file or directory)" in nginx -t**
A broken link in `sites-enabled`. Delete it and create it again with the right name.

## Security Best Practices

- Point `root` at the built output only, never at the project directory with its source, `.git` and `.env`.
- Everything in an SPA build is public. Never put secret keys in it.
- Enable HTTPS for every domain: [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md).

## Useful Related Commands

```bash
ls -l /etc/nginx/sites-enabled/         # which sites are active
sudo nginx -T | grep server_name        # every configured name
sudo rm /etc/nginx/sites-enabled/app.example.com   # disable a site, keep its file
dig +short example.com                  # check what DNS returns
```

## Conclusion

Each site has its own file, enabled by a link. The difference between a static site and an SPA is a single line: one returns 404 for unknown paths, and the other returns the application.

## Related Articles

- [How to Install Nginx on an Ubuntu VPS](./install-nginx-on-ubuntu-vps.md)
- [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md)
- [Redirect HTTP to HTTPS and www to Non-www in Nginx](./nginx-redirect-http-https-www.md)
