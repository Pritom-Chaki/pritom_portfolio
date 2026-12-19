---
title: "Deploy a Next.js App on an Ubuntu VPS"
slug: "deploy-nextjs-on-ubuntu-vps"
description: "Deploy Next.js to your own server from clone to HTTPS with PM2 and Nginx, including environment files, secrets and swap."
category: "Node.js"
tags:
  - nextjs
  - nodejs
  - deployment
  - vps
  - pm2
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

This guide deploys a Next.js application to your own server from start to finish: get the code, set the environment, build, run it with PM2 and publish it through Nginx. The same process works for most Node.js applications.

## What You Will Learn

- How to prepare a production build on a server
- How to create environment files and generate strong secrets
- How to update the site safely afterwards
- How to handle running out of memory during a build

## Prerequisites

- A server with a sudo user and firewall: [Initial Ubuntu VPS Setup: User, Updates and Firewall](../vps-linux/initial-ubuntu-vps-setup.md)
- Nginx, Node.js and PM2 installed: [How to Install Nginx on an Ubuntu VPS](../nginx/install-nginx-on-ubuntu-vps.md), [How to Install Node.js and npm on Ubuntu](./install-nodejs-on-ubuntu.md), [Run Node.js Apps in Production with PM2](./run-nodejs-apps-with-pm2.md)
- A domain pointing at the server
- The application in a Git repository the server can read: [Deploy from GitHub to a VPS with Deploy Keys](../deployment-devops/deploy-from-github-to-vps.md)

## Required Software and Environment

- Ubuntu 24.04 LTS or 26.04 LTS
- A Node.js version that your Next.js release supports
- About 2 GB of memory for the build, or swap space as described below
- Replace `example`, `example.com` and the repository address with your own

## Step-by-Step Instructions

### Step 1: Get the code

```bash
sudo mkdir -p /var/www/example
sudo chown your_user:your_user /var/www/example
git clone git@github.com:your_account/your_repo.git /var/www/example
cd /var/www/example
```

Owning the directory means no later step needs `sudo`. This prevents most permission problems.

### Step 2: Create the environment file

```bash
nano .env.production
chmod 600 .env.production
```

```text
DATABASE_URL=replace_with_your_value
SESSION_SECRET=replace_with_a_generated_secret
NEXT_PUBLIC_API_URL=https://api.example.com
```

Generate each secret separately:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

This prints 32 random bytes as 64 hexadecimal characters. Use a different value for each secret and each environment.

### Step 3: Install dependencies

```bash
npm ci
```

`npm ci` installs exactly the versions in `package-lock.json`. Do not add `--omit=dev` before building, because the build usually needs development packages such as TypeScript.

If it stops with a peer dependency conflict, the clean solution is to update the conflicting packages. As a temporary measure:

```bash
npm ci --legacy-peer-deps
```

This ignores the conflict instead of resolving it, so test the application carefully.

### Step 4: Build

```bash
npm run build
```

The result goes into `.next`. It should end with a list of your routes.

### Step 5: Start it with PM2

```bash
PORT=3000 pm2 start npm --name "example" -- start
pm2 save
curl -I http://127.0.0.1:3000
```

The last command should return a response. Complete the `pm2 startup` step from the PM2 guide once per server.

### Step 6: Publish it through Nginx

Create a server block that forwards your domain to port 3000, following [Nginx Reverse Proxy for Node.js and Next.js](../nginx/nginx-reverse-proxy-for-nodejs.md). Then add HTTPS using [Free SSL with Let's Encrypt and Certbot on Nginx](../nginx/ssl-certificate-lets-encrypt-certbot-nginx.md).

### Step 7: Deploy updates

```bash
cd /var/www/example
git pull --ff-only
npm ci
npm run build
pm2 restart example
```

Run them in order and stop if one fails. While the build runs, `.next` is being replaced, so visitors may briefly see errors. For a busy site, build in a second directory and switch to it when it is ready.

## Configuration Options Explained

- **`NEXT_PUBLIC_` variables** are copied into the browser code **during the build**. Changing one requires a new build, not only a restart. Everyone can read them, so never store a secret in one.
- **Other variables** stay on the server.
- **`PORT`** sets the port for `next start`. Set it in the PM2 command or ecosystem file, because Next.js does not read it from an `.env` file.

**Not enough memory?** A build that ends with only `Killed` ran out. Add swap space:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

This creates a 2 GB file, protects it, formats it as swap, activates it, and keeps it after a reboot. Check first with `swapon --show` that no swap exists.

## How to Verify the Deployment

```bash
pm2 status
curl -I https://example.com
pm2 logs example --lines 30 --nostream
```

The process should be `online`, the site should return `200`, and the log should be free of new errors. Also open the site and refresh an inner page.

## Common Errors and Troubleshooting

**"Could not find a production build in the '.next' directory"**
The build failed or was not run. Run `npm run build` and read its output.

**502 Bad Gateway**
The application is not running, or is on a different port. See the checks in the reverse proxy guide.

**An environment change has no effect**
For `NEXT_PUBLIC_` variables, rebuild. For the others, restart.

**"EACCES: permission denied" in .next or node_modules**
An earlier command ran with `sudo`. Restore ownership: `sudo chown -R your_user:your_user /var/www/example`.

**git pull refuses because of local changes**
Something was edited on the server. Look with `git status` and `git diff` before deciding what to do.

## Security Best Practices

- Never commit `.env` files. Check that they are in `.gitignore`.
- Do not use `sudo` for `npm`, `git` or `pm2`. Install scripts would run as root.
- Keep port 3000 closed in the firewall.
- Update Next.js promptly when security releases appear, since the server is exposed to the internet.

## Useful Related Commands

```bash
git log --oneline -5       # which version is deployed
free -h                    # memory and swap
du -sh .next node_modules  # disk use
```

## Conclusion

The pattern is always the same: pull, install, build, restart. Once it works by hand, put the update commands in a small script so that every deployment is identical.

## Related Articles

- [Run Node.js Apps in Production with PM2](./run-nodejs-apps-with-pm2.md)
- [Nginx Reverse Proxy for Node.js and Next.js](../nginx/nginx-reverse-proxy-for-nodejs.md)
- [Deploy from GitHub to a VPS with Deploy Keys](../deployment-devops/deploy-from-github-to-vps.md)
