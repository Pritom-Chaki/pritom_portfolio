---
title: "Nginx Reverse Proxy for Node.js and Next.js"
slug: "nginx-reverse-proxy-for-nodejs"
description: "Put Nginx in front of a Node.js app, with correct proxy headers, WebSocket support, static file caching and 502 troubleshooting."
category: "Nginx"
tags:
  - nginx
  - nodejs
  - nextjs
  - reverse-proxy
  - websocket
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A Node.js application listens on a port such as 3000. Visitors should not have to type that port, and the application should not handle HTTPS or slow clients itself. A *reverse proxy* solves this: Nginx receives the public request and forwards it to your application.

## What You Will Learn

- How to forward a domain to a local Node.js application
- What each proxy header does
- How to support WebSockets properly
- How to serve Next.js static files directly from Nginx
- How to diagnose a 502 error

## Prerequisites

- Nginx installed: [How to Install Nginx on an Ubuntu VPS](./install-nginx-on-ubuntu-vps.md)
- A Node.js application running on the server, ideally managed by PM2: [Run Node.js Apps in Production with PM2](../nodejs/run-nodejs-apps-with-pm2.md)
- A domain pointing at the server

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS with the packaged Nginx
- An application on port 3000. Change the port if yours differs
- Replace `example.com` and `/var/www/example` with your own values

## Step-by-Step Instructions

### Step 1: Confirm the application responds

```bash
curl -I http://127.0.0.1:3000
```

Any HTTP response is good. "Connection refused" means the application is not running on that port, and Nginx cannot fix that. Solve it first.

### Step 2: Add a shared WebSocket setting

```bash
sudo nano /etc/nginx/conf.d/websocket-upgrade.conf
```

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}
```

This is defined once and is then available to every site.

### Step 3: Create the server block

```bash
sudo nano /etc/nginx/sites-available/example.com
```

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
    }
}
```

### Step 4: Serve Next.js static files directly (optional)

For a Next.js application, add this inside the same `server` block:

```nginx
    location /_next/static/ {
        alias /var/www/example/.next/static/;
        expires 365d;
        access_log off;
    }
```

The filenames contain a hash that changes with each build, so a one-year cache is safe. Nginx needs read access to the directory. This is an optimisation, and Next.js serves these files correctly without it.

Both paths must end with a slash when you use `alias`.

### Step 5: Enable and reload

```bash
sudo ln -s /etc/nginx/sites-available/example.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## Configuration Options Explained

- `proxy_pass` is the address of your application. Using `127.0.0.1` instead of `localhost` avoids a common problem: `localhost` can resolve to the IPv6 address `::1` while the application listens only on IPv4.
- `proxy_http_version 1.1` is required for WebSockets.
- `Host` passes on the domain the visitor used. Without it, the application sees `127.0.0.1:3000`.
- `X-Real-IP` and `X-Forwarded-For` carry the visitor's address. Otherwise every request seems to come from the server itself.
- `X-Forwarded-Proto` tells the application whether the visitor used HTTP or HTTPS. Missing it is a frequent cause of redirect loops and wrong links.
- `Upgrade` and `Connection` allow a connection to become a WebSocket. Many examples hard-code `Connection 'upgrade'`. The `map` version sends it only when the visitor asked for an upgrade.

In Express, also set `app.set('trust proxy', 'loopback')`, so that it uses the forwarded address from your local proxy.

Optional settings inside `location`:

```nginx
        client_max_body_size 20m;
        proxy_read_timeout 120s;
```

`client_max_body_size` is the largest accepted upload, 1 MB by default. `proxy_read_timeout` is how long Nginx waits for the application between reads, 60 seconds by default.

## How to Verify the Configuration

```bash
curl -I http://example.com
sudo tail -n 20 /var/log/nginx/error.log
```

The first should return your application's response. The second should show no new errors.

## Common Errors and Troubleshooting

**502 Bad Gateway**
Nginx cannot reach the application. Check in this order:

1. Is it running? `pm2 status`
2. Is it on the expected port? `sudo ss -tlnp | grep 3000`
3. What does Nginx say? `sudo tail /var/log/nginx/error.log`. "Connection refused" means nothing is listening.

**504 Gateway Timeout**
The application is running but too slow. Find the slow request before raising `proxy_read_timeout`.

**413 Request Entity Too Large**
Increase `client_max_body_size`.

**The page loads without styles, and /_next/static returns 403 or 404**
The `alias` path is wrong, or Nginx cannot read it. Remove that block to confirm: the site should work without it.

**WebSockets disconnect after a minute**
Raise `proxy_read_timeout`, or have the application send regular pings.

## Security Best Practices

- Do not open the application port in UFW. Where possible, make the application listen on `127.0.0.1` only.
- Remember that Docker can publish ports around UFW. Bind them as `127.0.0.1:3000:3000`.
- Add HTTPS: [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md).
- Trust `X-Forwarded-For` only from your own proxy, because clients can send a fake one.

## Useful Related Commands

```bash
sudo ss -tlnp                             # all listening ports and their programs
curl -I -H "Host: example.com" http://127.0.0.1   # test before DNS is ready
sudo nginx -T | grep -n proxy_pass        # list all proxied applications
```

## Conclusion

Nginx now handles the public side and your application stays private. To host another application, run it on its own port and add another file with its own `server_name`.

## Related Articles

- [Run Node.js Apps in Production with PM2](../nodejs/run-nodejs-apps-with-pm2.md)
- [Deploy a Next.js App on an Ubuntu VPS](../nodejs/deploy-nextjs-on-ubuntu-vps.md)
- [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md)
