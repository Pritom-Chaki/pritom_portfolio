---
title: "Free SSL with Let's Encrypt and Certbot on Nginx"
slug: "ssl-certificate-lets-encrypt-certbot-nginx"
description: "Issue, verify and automatically renew free SSL certificates for one or more domains with Certbot and Nginx on Ubuntu."
category: "Nginx"
tags:
  - ssl
  - lets-encrypt
  - certbot
  - nginx
  - https
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Let's Encrypt issues free SSL/TLS certificates, and Certbot requests, installs and renews them for you. With the Nginx plugin, it also edits your server block to turn on HTTPS.

## What You Will Learn

- How to install Certbot for Nginx
- How to issue one certificate for several domains
- How to confirm that automatic renewal works
- How to solve the usual validation failures

## Prerequisites

- Nginx installed, with a working server block for your domain on port 80: [Nginx Server Blocks: Host Static Sites and SPAs](./nginx-server-blocks-static-sites-and-spas.md) or [Nginx Reverse Proxy for Node.js and Next.js](./nginx-reverse-proxy-for-nodejs.md)
- A DNS **A record** for every name on the certificate, already pointing at this server
- Ports 80 and 443 open

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- Certbot and its Nginx plugin, installed in Step 2
- Replace `example.com` and its subdomains with your own names

## Step-by-Step Instructions

### Step 1: Check DNS and ports

```bash
dig +short example.com
dig +short www.example.com
sudo ufw allow 'Nginx Full'
```

Each `dig` should print your server's IP address. Do not continue until it does. Failed attempts count towards Let's Encrypt's rate limits.

### Step 2: Install Certbot

From Ubuntu's repository:

```bash
sudo apt install certbot python3-certbot-nginx -y
```

`python3-certbot-nginx` is the plugin that reads and edits Nginx configuration.

The Certbot project itself recommends the snap package, which is updated sooner. Use **one** method, not both:

```bash
sudo apt remove certbot python3-certbot-nginx -y
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/local/bin/certbot
```

### Step 3: Request the certificate

```bash
sudo certbot --nginx -d example.com -d www.example.com -d api.example.com
```

- `--nginx` uses the Nginx plugin to prove that you control the domain and to install the certificate.
- Each `-d` adds one name. All of them share a single certificate.

On the first run, Certbot asks for an email address and for agreement to the terms. It then changes the matching server blocks, adding a `listen 443 ssl` section and a redirect from HTTP.

Every name needs a server block with a matching `server_name`. Otherwise the certificate is issued, but Certbot cannot install it for that name.

### Step 4: Test renewal

```bash
sudo certbot renew --dry-run
```

This simulates a renewal against a test server and changes nothing. It should end with a message that all simulated renewals succeeded.

Both packages install a timer that runs twice a day and renews certificates when they are close to expiring:

```bash
systemctl list-timers | grep -i certbot
```

## Configuration Options Explained

Certbot adds lines like these, marked `# managed by Certbot`:

```nginx
    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
```

- `fullchain.pem` is your certificate plus the intermediate certificate. Using `cert.pem` instead causes trust errors on some devices.
- `privkey.pem` is the private key. Keep it secret.
- The files in `live/` are links that always point to the newest version, so renewals need no configuration change.

**Certificate lifetimes are getting shorter.** Certificates are currently valid for 90 days. Let's Encrypt has announced that the default drops to 64 days on 10 February 2027 and to 45 days on 16 February 2028. Automatic renewal handles this, but a cron job with a fixed interval, or renewal by hand, may not.

## How to Verify the Certificate

```bash
sudo certbot certificates
curl -I https://example.com
curl -I http://example.com
```

- `certbot certificates` lists the names, expiry date and file paths.
- The HTTPS request should succeed without a certificate error.
- The HTTP request should return `301` with an `https://` location.

To check the dates from outside:

```bash
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -dates
```

## Common Errors and Troubleshooting

**"Timeout during connect (likely firewall problem)"**
Let's Encrypt cannot reach port 80. Check UFW and your provider's firewall.

**"DNS problem: NXDOMAIN looking up A for ..."**
The name has no DNS record yet. Add it and wait. A name such as `www.api.example.com` needs its own record too.

**"unauthorized" or "Invalid response"**
The domain points somewhere else. Check for an old **AAAA** record, because Let's Encrypt prefers IPv6 when one exists.

**"Could not automatically find a matching server block"**
Add the name to `server_name`, reload Nginx, then run `sudo certbot install --cert-name example.com`.

**"too many failed authorizations recently"**
You have reached a rate limit. Fix the cause, wait, and practise with `--dry-run`.

**The browser still shows the old certificate**
Run `sudo systemctl reload nginx`.

## Security Best Practices

- Monitor expiry yourself. Let's Encrypt no longer sends expiry reminder emails.
- Never copy `privkey.pem` into a repository or chat.
- Keep port 80 open, because the default validation method uses it. Nginx only needs to redirect there.
- Add HSTS only when every subdomain supports HTTPS, since browsers remember it.

## Useful Related Commands

```bash
sudo certbot --nginx --cert-name example.com -d example.com -d www.example.com -d shop.example.com  # change the list of names
sudo certbot delete --cert-name old.example.com  # delete a certificate you no longer use
sudo tail -n 50 /var/log/letsencrypt/letsencrypt.log
```

Before deleting a certificate, remove it from the Nginx configuration. Otherwise the next reload fails.

## Conclusion

Once DNS is correct and port 80 is open, HTTPS takes a single command. The dry run matters just as much, because it shows that the certificate will renew without you.

## Related Articles

- [Redirect HTTP to HTTPS and www to Non-www in Nginx](./nginx-redirect-http-https-www.md)
- [Nginx Server Blocks: Host Static Sites and SPAs](./nginx-server-blocks-static-sites-and-spas.md)
- [How to Install Nginx on an Ubuntu VPS](./install-nginx-on-ubuntu-vps.md)
