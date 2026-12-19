---
title: "Redirect HTTP to HTTPS and www to Non-www in Nginx"
slug: "nginx-redirect-http-https-www"
description: "Send every version of your domain to one canonical HTTPS address with Nginx, and fix redirect loops."
category: "Nginx"
tags:
  - nginx
  - redirect
  - https
  - seo
  - www
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A site that answers on `http://`, `https://`, `www` and non-`www` looks like four sites to search engines and cookies. This guide sends every variation to one address, using permanent redirects in Nginx.

## What You Will Learn

- How to choose one canonical address
- How to redirect HTTP to HTTPS
- How to redirect the bare domain to `www`, or the reverse
- How to find and fix redirect loops

## Prerequisites

- A working site in Nginx
- A certificate that covers **both** `example.com` and `www.example.com`: [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md)
- DNS records for both names

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS with Nginx
- Certificate files under `/etc/letsencrypt/live/example.com/`
- The example proxies an application on port 3000. Replace that part with your own site's settings

## Step-by-Step Instructions

### Step 1: Pick the canonical address

Either `https://www.example.com` or `https://example.com` is fine. What matters is using one everywhere. This guide uses `www`. To use the bare domain, swap the two names.

### Step 2: Back up the current file

```bash
sudo cp /etc/nginx/sites-available/example.com ~/example.com.nginx.bak
sudo nano /etc/nginx/sites-available/example.com
```

Keep the backup outside `sites-enabled`, because Nginx loads every file in that directory.

### Step 3: Write three server blocks

```nginx
# 1. All HTTP traffic goes to the canonical HTTPS address
server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;

    return 301 https://www.example.com$request_uri;
}

# 2. HTTPS on the bare domain goes to www
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name example.com;

    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;

    return 301 https://www.example.com$request_uri;
}

# 3. The real site
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name www.example.com;

    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 4: Test and reload

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## Configuration Options Explained

- `return 301` sends a permanent redirect. Browsers and search engines remember it.
- `$request_uri` keeps the path and query string, so `/blog?page=2` stays `/blog?page=2`.
- **Why block 2 needs a certificate:** the browser completes the secure connection *before* it receives the redirect. Without a certificate for the bare domain, visitors see a warning and never reach the redirect.
- **Why block 1 goes straight to the final address:** it avoids two redirects in a row, from HTTP to HTTPS and then from bare to `www`.

While testing, use `302`, a temporary redirect. Browsers cache `301` strongly, so a mistake can appear to persist after you have fixed it.

## How to Verify the Redirects

```bash
for u in http://example.com http://www.example.com https://example.com https://www.example.com; do
  curl -s -o /dev/null -w "%{http_code}  $u -> %{redirect_url}\n" "$u/test?x=1"
done
```

The first three should show `301` and `https://www.example.com/test?x=1`. The last is answered by your site, with no redirect.

## Common Errors and Troubleshooting

**"Too many redirects"**
Three usual causes:

1. Two rules point at each other, such as `www` to bare in Nginx and bare to `www` in the application or DNS panel.
2. Cloudflare is set to "Flexible" SSL. It contacts your server over HTTP, which redirects to HTTPS forever. Use "Full (strict)".
3. The application does its own HTTPS redirect but does not receive `X-Forwarded-Proto`.

**Certificate warning on one of the names**
The certificate does not include it. Check with `sudo certbot certificates` and request it again with both names.

**"no ssl_certificate is defined for the listen ... ssl directive"**
A block listens on 443 without certificate lines. Add them.

**The old redirect still happens**
Your browser cached the 301. Test with `curl` or a private window.

## Security Best Practices

- Redirect everything, including API subdomains, so that nothing is sent unencrypted.
- Mark session cookies as `Secure`, so browsers never send them over HTTP.
- After HTTPS has worked reliably for a while, consider HSTS in block 3, starting with a short period:

```nginx
    add_header Strict-Transport-Security "max-age=86400" always;
```

**Warning:** browsers enforce HSTS until `max-age` has passed. If HTTPS breaks in that time, visitors cannot get in. Increase the value only gradually.

## Useful Related Commands

```bash
curl -sIL http://example.com | grep -Ei '^(HTTP|location)'   # follow the whole chain
sudo nginx -T | grep -n 'return 301'                         # list all redirects
```

## Conclusion

Three blocks cover every case: one for HTTP, one for the unwanted HTTPS name, and one for the site itself. Every visitor reaches the same address with at most one redirect.

## Related Articles

- [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md)
- [Nginx Server Blocks: Host Static Sites and SPAs](./nginx-server-blocks-static-sites-and-spas.md)
- [Nginx Reverse Proxy for Node.js and Next.js](./nginx-reverse-proxy-for-nodejs.md)
