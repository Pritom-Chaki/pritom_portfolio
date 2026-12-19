---
title: "How to Install Nginx on an Ubuntu VPS"
slug: "install-nginx-on-ubuntu-vps"
description: "Install Nginx on Ubuntu, open the firewall, learn the file layout, and know when to reload or restart."
category: "Nginx"
tags:
  - nginx
  - ubuntu
  - vps
  - web-server
  - server-administration
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Nginx is the web server that sits in front of most modern applications. It serves static files, passes requests to Node.js or PHP, and handles HTTPS. This guide installs it on Ubuntu, opens the firewall and shows where everything lives.

## What You Will Learn

- How to install Nginx from Ubuntu's repository
- How to open ports 80 and 443 in UFW
- Where the configuration and log files are
- When to reload and when to restart

## Prerequisites

- An Ubuntu server with a sudo user and an active firewall: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- No other web server on port 80. Check with `sudo ss -tlnp | grep ':80 '`. No output means the port is free

## Required Software and Environment

- Ubuntu 24.04 LTS, which packages Nginx 1.24, or Ubuntu 26.04 LTS, which packages Nginx 1.28
- A user with sudo rights

## Step-by-Step Instructions

### Step 1: Install Nginx

```bash
sudo apt update
sudo apt install nginx -y
```

- `apt update` refreshes the package list.
- `apt install nginx` installs the server and registers it as a system service. On Ubuntu it starts immediately and on every boot.
- `-y` confirms the installation automatically.

### Step 2: Open the firewall

```bash
sudo ufw app list
sudo ufw allow 'Nginx Full'
```

`ufw app list` shows the profiles that installed packages provide:

- `Nginx HTTP` opens port 80 only.
- `Nginx HTTPS` opens port 443 only.
- `Nginx Full` opens both, which is what you want for a site with HTTPS.

Some providers also have their own firewall in the control panel. Ports 80 and 443 must be open there too.

### Step 3: Open the default page

Find the server's public address, then visit `http://your_server_ip` in a browser:

```bash
hostname -I
```

You should see the "Welcome to nginx!" page. If `hostname -I` shows only private addresses, use the public IP from your provider's panel.

### Step 4: Control the service

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl restart nginx
```

- `nginx -t` tests the configuration. Run it before every reload.
- `reload` applies new configuration without dropping active connections. This is the normal choice.
- `restart` stops and starts the server, which briefly interrupts traffic. If the configuration is broken, Nginx stays down.

A safe habit is to combine them, so that a failed test prevents the reload:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## Configuration Options Explained

The important paths on Ubuntu:

- `/etc/nginx/nginx.conf`: the main file, which includes the others
- `/etc/nginx/sites-available/`: one file per site, whether active or not
- `/etc/nginx/sites-enabled/`: symbolic links to the sites that are active
- `/etc/nginx/conf.d/`: extra settings loaded for all sites
- `/var/www/html/`: the default site's files
- `/var/log/nginx/access.log` and `error.log`: the default logs

A useful small addition is to hide the exact Nginx version in headers and error pages:

```bash
echo 'server_tokens off;' | sudo tee /etc/nginx/conf.d/security.conf
sudo nginx -t && sudo systemctl reload nginx
```

If the test reports a duplicate `server_tokens` directive, it is already set in `nginx.conf`. Change it there and delete the new file.

## How to Verify the Installation

```bash
nginx -v
systemctl status nginx --no-pager
curl -I http://localhost
```

- `nginx -v` prints the version.
- `systemctl status` should show `active (running)`.
- `curl -I` should return `HTTP/1.1 200 OK` with a `Server: nginx` header.

## Common Errors and Troubleshooting

**"bind() to 0.0.0.0:80 failed (98: Address already in use)"**
Another program, often Apache, uses port 80. Identify it with `sudo ss -tlnp | grep ':80 '`. If you do not need Apache: `sudo systemctl disable --now apache2`.

**The page works with curl on the server but not in a browser**
A firewall is blocking it. Check `sudo ufw status` and your provider's firewall.

**"nginx.service failed because the control process exited"**
Usually a configuration mistake. `sudo nginx -t` gives the file and line number.

## Security Best Practices

- Keep Nginx updated along with the system.
- Open only ports 80 and 443 for web traffic. Application ports such as 3000 should stay private behind Nginx.
- Add HTTPS before you accept logins or personal data.
- Do not place backups, archives or `.env` files inside a web root.

## Useful Related Commands

```bash
sudo nginx -T                          # print the complete active configuration
sudo tail -f /var/log/nginx/error.log  # follow errors live (Ctrl+C to stop)
sudo journalctl -u nginx -n 50         # recent service messages
sudo systemctl is-enabled nginx        # does it start on boot?
```

## Conclusion

Nginx is running and reachable. From here, add your first site, put it in front of an application, and then enable HTTPS.

## Related Articles

- [Nginx Server Blocks: Host Static Sites and SPAs](./nginx-server-blocks-static-sites-and-spas.md)
- [Nginx Reverse Proxy for Node.js and Next.js](./nginx-reverse-proxy-for-nodejs.md)
- [Free SSL with Let's Encrypt and Certbot on Nginx](./ssl-certificate-lets-encrypt-certbot-nginx.md)
